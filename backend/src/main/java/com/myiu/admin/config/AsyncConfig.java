package com.myiu.admin.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.aop.interceptor.AsyncUncaughtExceptionHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.AsyncConfigurer;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;
import java.util.concurrent.ThreadPoolExecutor;

/**
 * Bounded async thread pool — replaces Spring's default SimpleAsyncTaskExecutor
 * which creates a new thread per task (unbounded, no pooling).
 *
 * Sizing rule (Google/Netflix convention):
 *   core  = availableProcessors * 2  (I/O-bound tasks spend time waiting on DB)
 *   max   = availableProcessors * 4
 *   queue = 500 backlog before CallerRunsPolicy kicks in (provides back-pressure)
 */
@Configuration
@Slf4j
public class AsyncConfig implements AsyncConfigurer {

    @Bean(name = "taskExecutor")
    @Override
    public Executor getAsyncExecutor() {
        int cores = Runtime.getRuntime().availableProcessors();
        ThreadPoolTaskExecutor exec = new ThreadPoolTaskExecutor();
        exec.setCorePoolSize(cores * 2);
        exec.setMaxPoolSize(cores * 4);
        exec.setQueueCapacity(500);
        exec.setThreadNamePrefix("myiu-async-");
        // CallerRunsPolicy: if the queue is full, the calling thread runs the task
        // (provides natural back-pressure instead of throwing RejectedExecutionException)
        exec.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        exec.setWaitForTasksToCompleteOnShutdown(true);
        exec.setAwaitTerminationSeconds(30);
        exec.initialize();
        return exec;
    }

    @Override
    public AsyncUncaughtExceptionHandler getAsyncUncaughtExceptionHandler() {
        return (ex, method, params) ->
                log.error("@Async method '{}' threw unexpected exception: {}",
                        method.getName(), ex.getMessage(), ex);
    }
}
