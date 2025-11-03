# 🔐 GitHub Secrets Configuration Guide

## ⚠️ IMPORTANT: Never commit real secrets to the repository!

This guide explains how to set up GitHub Secrets for the Bietalreef Assistant API.

---

## 📋 Step-by-Step Instructions

### 1. Navigate to Repository Settings

1. Go to your repository: https://github.com/bietalreef/bietalreef-assistant
2. Click on **"Settings"** tab (top right)
3. In the left sidebar, click **"Secrets and variables"** → **"Actions"**

### 2. Add Repository Secrets

Click **"New repository secret"** button and add each of the following secrets:

---

## 🔑 Required Secrets

### OpenAI Configuration

#### `OPENAI_API_KEY`
- **Description:** Your OpenAI API key
- **How to get:** 
  1. Go to https://platform.openai.com/api-keys
  2. Click "Create new secret key"
  3. Copy the key (starts with `sk-...`)
- **Example:** `sk-proj-abc123...xyz789`

#### `OPENAI_MODEL`
- **Description:** OpenAI model to use
- **Value:** `gpt-4o-mini`
- **Alternative:** `gpt-4o`, `gpt-4-turbo`, `gpt-3.5-turbo`

---

### API Keys

#### `SERVER_API_KEY`
- **Description:** API key for frontend/client access
- **How to generate:** Use a random string generator
- **Example:** `biet_frontend_key_a1b2c3d4e5f6g7h8`
- **Command to generate:**
  ```bash
  openssl rand -hex 32
  ```

#### `ADMIN_API_KEY`
- **Description:** API key for admin access (SSH execution)
- **How to generate:** Use a random string generator (different from SERVER_API_KEY)
- **Example:** `biet_admin_key_z9y8x7w6v5u4t3s2`
- **Command to generate:**
  ```bash
  openssl rand -hex 32
  ```

---

### Database Configuration

#### `DATABASE_URL`
- **Description:** PostgreSQL connection string
- **Format:** `postgres://username:password@host:port/database`
- **Example:** `postgres://bietalreef_user:SecurePass123@db.example.com:5432/bietalreef`
- **For local development:** `postgres://postgres:postgres@localhost:5432/bietalreef`

**⚠️ Security Tips:**
- Use strong passwords (16+ characters)
- Enable SSL in production
- Restrict database access by IP

---

### SSH Execution Configuration

#### `EXEC_PRIVATE_KEY`
- **Description:** SSH private key content for remote execution
- **How to get:**
  ```bash
  cat ~/.ssh/id_rsa
  # or
  cat /path/to/your/private_key
  ```
- **Format:** Include the full key with headers
  ```
  -----BEGIN OPENSSH PRIVATE KEY-----
  b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAABlwAAAAdzc2gtcn
  ... (multiple lines) ...
  -----END OPENSSH PRIVATE KEY-----
  ```
- **⚠️ IMPORTANT:** 
  - This is the **private key**, keep it secret!
  - Never commit to repository
  - Use read-only keys if possible

**Alternative:** Instead of storing the key content, you can store the path on the server:

#### `EXEC_PRIVATE_KEY_PATH` (Alternative)
- **Description:** Path to SSH private key on the server
- **Example:** `/home/biet/.ssh/exec_key`
- **⚠️ Note:** Only works if the key file exists on the deployment server

---

#### `EXEC_DEFAULT_HOST`
- **Description:** Default SSH host for command execution
- **Example:** `127.0.0.1` (localhost)
- **Or:** `server.bietalreef.ae`

#### `EXEC_DEFAULT_USER`
- **Description:** Default SSH username
- **Example:** `biet`
- **Or:** `ubuntu`, `root`, etc.

#### `EXEC_DEFAULT_PORT`
- **Description:** Default SSH port
- **Value:** `22` (standard SSH port)
- **Or:** Custom port like `2222`

---

### System Configuration

#### `SYSTEM_PROMPT`
- **Description:** AI system prompt (Arabic)
- **Value:**
  ```
  أنت "الوكيل الشخصي الإماراتي" لمنصة بيت الريف. تتحدث باللهجة الإماراتية الأصيلة وتقدم خدمة عملاء متميزة. تساعد العملاء في استشارات البناء والتشطيب، اختيار المواد، التواصل مع الحرفيين، وإدارة المشاريع. كن ودوداً، محترفاً، ومفيداً.
  ```
- **Customization:** You can modify this based on your needs

#### `PORT` (Optional)
- **Description:** Server port
- **Default:** `3001`
- **Example:** `3000`, `8080`

#### `NODE_ENV` (Optional)
- **Description:** Node environment
- **Value:** `production`
- **For development:** `development`

---

## 📸 Screenshot Guide

### Adding a Secret

1. **Click "New repository secret"**
   ![Step 1](https://docs.github.com/assets/cb-8663/images/help/repository/actions-secrets-new.png)

2. **Enter secret name and value**
   - Name: `OPENAI_API_KEY`
   - Value: `sk-proj-abc123...`
   
3. **Click "Add secret"**

4. **Repeat for all secrets**

---

## ✅ Verification Checklist

After adding all secrets, verify:

- [ ] `OPENAI_API_KEY` - Valid OpenAI key
- [ ] `OPENAI_MODEL` - Model name (e.g., `gpt-4o-mini`)
- [ ] `SERVER_API_KEY` - Random 32+ character string
- [ ] `ADMIN_API_KEY` - Random 32+ character string (different from SERVER_API_KEY)
- [ ] `DATABASE_URL` - Valid PostgreSQL connection string
- [ ] `EXEC_PRIVATE_KEY` or `EXEC_PRIVATE_KEY_PATH` - Valid SSH key
- [ ] `EXEC_DEFAULT_HOST` - Valid hostname or IP
- [ ] `EXEC_DEFAULT_USER` - Valid SSH username
- [ ] `EXEC_DEFAULT_PORT` - Valid port number (usually 22)
- [ ] `SYSTEM_PROMPT` - Arabic system prompt

---

## 🔒 Security Best Practices

### 1. API Keys
- ✅ Use strong, random keys (32+ characters)
- ✅ Rotate keys regularly (every 90 days)
- ✅ Never share keys via email or chat
- ✅ Use different keys for development and production

### 2. SSH Keys
- ✅ Use dedicated keys for automation
- ✅ Limit key permissions (read-only if possible)
- ✅ Use passphrase-protected keys
- ✅ Rotate keys regularly

### 3. Database
- ✅ Use strong passwords (16+ characters)
- ✅ Enable SSL/TLS connections
- ✅ Restrict access by IP whitelist
- ✅ Regular backups

### 4. Monitoring
- ✅ Enable GitHub audit logs
- ✅ Monitor API usage
- ✅ Set up alerts for failed authentications
- ✅ Review execution logs regularly

---

## 🚨 What to Do If Secrets Are Compromised

### If API keys are leaked:
1. **Immediately revoke** the compromised key
2. **Generate new keys** and update GitHub Secrets
3. **Review logs** for unauthorized access
4. **Notify team members**

### If SSH keys are leaked:
1. **Remove the key** from authorized_keys on all servers
2. **Generate new SSH key pair**
3. **Update GitHub Secrets**
4. **Audit server access logs**

### If database credentials are leaked:
1. **Change database password** immediately
2. **Update DATABASE_URL** in GitHub Secrets
3. **Review database logs** for unauthorized queries
4. **Consider rotating database**

---

## 📞 Support

If you need help setting up secrets:
- 📧 Email: support@bietalreef.ae
- 📱 WhatsApp: +971 XX XXX XXXX
- 🌐 Website: https://bietalreef.ae

---

## 📚 Additional Resources

- [GitHub Secrets Documentation](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/security.html)
- [SSH Key Management](https://www.ssh.com/academy/ssh/key)

---

**Last Updated:** November 3, 2025  
**Version:** 1.0.0
