# Putting Vibes 2.0 on a VPS

One script sets up everything on a fresh **Ubuntu 24.04** server (2 vCPU and 4 GB memory suggested):

- Node.js, PostgreSQL and the Caddy web server
- HTTPS certificates, fetched and renewed automatically
- Restart after a crash or reboot
- A backup every day at 2:30 AM India time, kept for 14 days
- A firewall that leaves only SSH, HTTP and HTTPS open

**Only for an empty server.** The script replaces Caddy's settings and turns the firewall on, so it refuses to start where another project is already running.

## Before you start

1. Point your address (for example `register.example.com`) at the server with a DNS **A record**. Add an AAAA record only if the server really has IPv6.
2. If your VPS company has its own firewall page, open ports 80 and 443 there.

Below, replace `SERVER_IP` and `register.example.com` with yours. If you do not sign in as `root`, replace that too.

## Install

On your computer, in the project folder:

```powershell
tar --exclude=node_modules --exclude=.next --exclude=.env --exclude=.env.local -czf vibes.tgz server web deploy
```
```powershell
scp vibes.tgz root@SERVER_IP:
```
```powershell
ssh root@SERVER_IP
```

Then on the server:

```bash
rm -rf ~/vibes && mkdir ~/vibes && tar -xzf vibes.tgz -C ~/vibes
sudo bash ~/vibes/deploy/setup.sh register.example.com
```

It ends with "Live:" and your address. Now create your admin login. It asks for a password:

```bash
cd /opt/vibes/server && sudo -u vibes npm run admin:create -- you@example.com "Your Name"
```

## Check it before opening registration

1. Register a test person on your phone, using mobile data, and find them in `https://register.example.com/admin/`.
2. Restart the server with `sudo reboot`. After a minute or two the site should be back by itself.
3. Prove that a backup can be restored: `sudo bash /opt/vibes/deploy/check-backup.sh`
4. Cancel the test person in the admin panel.
5. Run the load test (it uses its own database, not the real one):

```bash
sudo -u postgres createdb --owner=vibes vibes_load_test
cd /opt/vibes/server && sudo -u vibes env TEST_DATABASE_URL='postgres:///vibes_load_test?host=/var/run/postgresql&user=vibes' npm run test:load
sudo -u postgres dropdb vibes_load_test
```

## Update later

Repeat the install steps. The script backs up first and keeps the registrations, logins and settings. The site can be unavailable for a minute or so, so do it at a quiet time.

## Copy backups off the server

The backups are on the same server as the database, so **if the server is lost, both are lost**. Copy the newest one to another place every day while registration is open. On the server:

```bash
sudo sh -c 'cp "$(ls -1 /var/backups/vibes/*.dump | tail -n 1)" /root/latest.dump'
```

On your computer:

```powershell
scp root@SERVER_IP:/root/latest.dump .
```

These files hold people's phone numbers and emails, so keep them private. Many VPS companies also sell automatic snapshots, which are a good second safety net.

## Restore a backup

This **replaces everything** in the live database with what was in the backup. Put the file's name in place of `FILE`:

```bash
sudo systemctl start vibes-backup      # save the present state first
sudo systemctl stop vibes-api
sudo -u postgres dropdb vibes
sudo -u postgres createdb --owner=vibes vibes
sudo -u vibes pg_restore --no-owner --exit-on-error --dbname=vibes /var/backups/vibes/FILE.dump
sudo systemctl start vibes-api
```

## When something is wrong

| To see | Run |
| --- | --- |
| Is everything running? | `systemctl status vibes-api vibes-web caddy postgresql` |
| Errors from the API | `sudo journalctl -u vibes-api -n 50` |
| Errors from the site | `sudo journalctl -u vibes-web -n 50` |
| HTTPS problems | `sudo journalctl -u caddy -n 50` |
| Did the backups run? | `systemctl list-timers vibes-backup.timer` and `sudo ls -lh /var/backups/vibes` |

A free uptime monitor pointed at `https://register.example.com/api/health` will tell you if the site or its database goes down.

**Cloudflare or another proxy:** leave its proxy off ("DNS only"). With it on, visitors share a few addresses, and the limit on registrations per minute would block real people.
