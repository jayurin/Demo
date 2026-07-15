const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    const res = await ssh.execCommand('docker ps');
    console.log(res.stdout);
    ssh.dispose();
});
