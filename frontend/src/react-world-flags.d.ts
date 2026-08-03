declare module 'react-world-flags' {
  import { FC, ImgHTMLAttributes } from 'react'
  interface FlagProps extends ImgHTMLAttributes<HTMLImageElement> {
    code: string
  }
  const Flag: FC<FlagProps>
  export default Flag
}
