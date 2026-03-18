declare module "ali-oss" {
  interface PutResult {
    name: string
    url: string
    res: any
  }

  interface OSSOptions {
    accessKeyId: string | undefined
    accessKeySecret: string | undefined
    bucket: string | undefined
    endpoint: string | undefined
    cname?: boolean
    isRequestPay?: boolean
    secure?: boolean
  }

  class OSS {
    constructor(options: OSSOptions)
    put(name: string, file: string | any, options?: any): Promise<PutResult>
  }

  export default OSS
}
