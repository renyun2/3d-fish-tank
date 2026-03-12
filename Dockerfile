# 使用nginx作为静态文件服务器
FROM nginx:alpine

# 设置工作目录
WORKDIR /usr/share/nginx/html

# 删除默认的nginx静态资源
RUN rm -rf ./*

# 复制项目文件到nginx目录
COPY index.html .
COPY js/ ./js/

# 复制自定义nginx配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露80端口
EXPOSE 80

# 启动nginx
CMD ["nginx", "-g", "daemon off;"]
