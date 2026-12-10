const config = { async rewrites(){return [{source:'/api/:path*',destination:`${process.env.API_ORIGIN||'http://127.0.0.1:5000'}/api/:path*`}]} };
export default config;
