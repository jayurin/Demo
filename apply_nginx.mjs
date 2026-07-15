import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    await ssh.execCommand('rm -f /etc/nginx/conf.d/default.conf');

    const nginxConf = `server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \\$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \\$host;
        proxy_cache_bypass \\$http_upgrade;
    }
}`;
    
    // Write the new config
    await ssh.execCommand('echo "' + nginxConf + '" > /etc/nginx/conf.d/medlend.conf');
    
    // Check syntax
    const test = await ssh.execCommand('nginx -t');
    console.log('Nginx test:', test.stdout, test.stderr);
    
    // Restart nginx
    const res = await ssh.execCommand('systemctl restart nginx');
    console.log('Nginx restarted:', res.stdout, res.stderr);
    
    ssh.dispose();
});
