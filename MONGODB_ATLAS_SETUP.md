# MongoDB Atlas Connection Setup Guide

## 🎯 Complete Fix for MongoDB Atlas Connection

This guide will help you fix all common MongoDB Atlas connection errors including:
- ❌ `mongodb+srv URI cannot have port number`
- ❌ `ECONNREFUSED ::1:27017`
- ❌ `bad auth: Authentication failed`

---

## 📋 Step-by-Step Setup

### Step 1: Get Your MongoDB Atlas Connection String

1. **Log in to MongoDB Atlas**: https://cloud.mongodb.com/
2. **Click "Connect"** on your cluster
3. **Choose "Connect your application"**
4. **Select Driver**: Node.js
5. **Copy the connection string** - it should look like:
   ```
   mongodb+srv://<username>:<password>@cluster0.abc123.mongodb.net/<database>?retryWrites=true&w=majority
   ```

### Step 2: Configure Your `.env` File

**File:** `server/.env`

```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas Connection String
# IMPORTANT: Replace <username>, <password>, and <cluster-url> with YOUR actual values
MONGO_URI=mongodb+srv://carelyuser:myPassword123@cluster0.abc123.mongodb.net/carely?retryWrites=true&w=majority

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here
```

**⚠️ CRITICAL RULES:**

1. **Use `mongodb+srv://`** (NOT `mongodb://`)
2. **NO port number** (remove `:27017` if present)
3. **Replace placeholders**:
   - `<username>` → Your Atlas database username
   - `<password>` → Your Atlas database password
   - `<cluster-url>` → Your cluster URL (e.g., `cluster0.abc123.mongodb.net`)
   - `<database>` → Your database name (e.g., `carely`)

**Example with real values:**
```env
MONGO_URI=mongodb+srv://johnsmith:SecurePass123@cluster0.mongodb.net/carely?retryWrites=true&w=majority
```

### Step 3: Whitelist Your IP Address in Atlas

1. Go to **MongoDB Atlas Dashboard**
2. Click **Network Access** (left sidebar)
3. Click **"Add IP Address"**
4. Choose one:
   - **"Add Current IP Address"** (for your current location)
   - **"Allow Access from Anywhere"** (`0.0.0.0/0`) - for development only!
5. Click **"Confirm"**

**⚠️ Security Note:** For production, only whitelist specific IP addresses.

### Step 4: Verify Database User Credentials

1. Go to **Database Access** (left sidebar)
2. Verify your username exists
3. If needed, click **"Edit"** to reset password
4. Ensure user has **"Read and write to any database"** permission

### Step 5: Test Connection

**Start your server:**
```bash
cd server
npm start
```

**Expected output:**
```
✅ MongoDB Connected: cluster0-shard-00-00.abc123.mongodb.net
📊 Database: carely
Server running in development mode on port 5000
```

---

## 🔧 Common Errors & Solutions

### Error 1: `mongodb+srv URI cannot have port number`

**Problem:** Your connection string includes `:27017` or another port.

**Solution:**
```env
# ❌ WRONG
MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net:27017/carely

# ✅ CORRECT
MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net/carely?retryWrites=true&w=majority
```

**Why?** The `+srv` protocol automatically determines the correct port. Adding a port manually causes conflicts.

---

### Error 2: `ECONNREFUSED ::1:27017`

**Problem:** Your app is trying to connect to a local MongoDB instance instead of Atlas.

**Causes:**
1. `MONGO_URI` not set in `.env`
2. `.env` file not loaded properly
3. Fallback to default local connection

**Solutions:**

**A. Verify `.env` file exists and is correct:**
```env
MONGO_URI=mongodb+srv://username:password@cluster0.mongodb.net/carely?retryWrites=true&w=majority
```

**B. Ensure `dotenv` is loaded in `server/src/index.js`:**
```javascript
const dotenv = require('dotenv');
dotenv.config(); // MUST be at the top, before other imports
```

**C. Check `.env` file location:**
- Should be in `server/.env` (NOT `server/src/.env`)
- If in a different location, specify path:
  ```javascript
  dotenv.config({ path: './path/to/.env' });
  ```

**D. Restart your server** after changing `.env`:
```bash
# Stop server (Ctrl+C)
npm start
```

---

### Error 3: `bad auth: Authentication failed`

**Problem:** Username or password is incorrect.

**Solutions:**

**A. Verify credentials in Atlas:**
1. Go to **Database Access**
2. Check username spelling
3. Reset password if needed

**B. URL-encode special characters in password:**

If your password contains special characters like `@`, `#`, `$`, `%`, etc., you must URL-encode them:

| Character | Encoded |
|-----------|---------|
| `@` | `%40` |
| `#` | `%23` |
| `$` | `%24` |
| `%` | `%25` |
| `&` | `%26` |
| `/` | `%2F` |

**Example:**
```env
# Password: MyPass@123#
# ❌ WRONG
MONGO_URI=mongodb+srv://user:MyPass@123#@cluster0.mongodb.net/carely

# ✅ CORRECT (URL-encoded)
MONGO_URI=mongodb+srv://user:MyPass%40123%23@cluster0.mongodb.net/carely?retryWrites=true&w=majority
```

**C. Create a new database user with a simple password:**
1. Go to **Database Access**
2. Click **"Add New Database User"**
3. Use a password without special characters (e.g., `SecurePass123`)
4. Update `.env` with new credentials

---

### Error 4: `IP not whitelisted`

**Problem:** Your IP address is not allowed to connect.

**Solution:**
1. Go to **Network Access** in Atlas
2. Click **"Add IP Address"**
3. Add your current IP or `0.0.0.0/0` (for development)
4. Wait 1-2 minutes for changes to propagate

---

## 🧪 Testing Your Connection

### Test 1: Server Startup
```bash
cd server
npm start
```

**Expected:**
```
✅ MongoDB Connected: cluster0-shard-00-00.abc123.mongodb.net
📊 Database: carely
```

### Test 2: MongoDB Compass

1. **Open MongoDB Compass**
2. **Paste your connection string:**
   ```
   mongodb+srv://username:password@cluster0.mongodb.net/carely?retryWrites=true&w=majority
   ```
3. **Click "Connect"**
4. **You should see your database and collections**

**⚠️ Use the SAME connection string from `.env`**

### Test 3: Create a Test Document

Add this route to `server/src/index.js`:
```javascript
// Test MongoDB connection
app.get('/api/test-db', async (req, res) => {
    try {
        const mongoose = require('mongoose');
        const isConnected = mongoose.connection.readyState === 1;
        res.json({
            success: true,
            connected: isConnected,
            database: mongoose.connection.name,
            host: mongoose.connection.host
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
```

**Test in browser:** http://localhost:5000/api/test-db

**Expected response:**
```json
{
  "success": true,
  "connected": true,
  "database": "carely",
  "host": "cluster0-shard-00-00.abc123.mongodb.net"
}
```

---

## 📊 Connection String Breakdown

```
mongodb+srv://username:password@cluster0.abc123.mongodb.net/carely?retryWrites=true&w=majority
```

| Part | Description |
|------|-------------|
| `mongodb+srv://` | Protocol (uses DNS SRV records) |
| `username` | Database user (NOT your Atlas login) |
| `password` | Database user password |
| `@` | Separator |
| `cluster0.abc123.mongodb.net` | Cluster hostname |
| `/carely` | Database name |
| `?retryWrites=true&w=majority` | Connection options |

---

## 🔄 Local vs Atlas Development

### Option 1: Use Atlas for Everything (Recommended)
```env
MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net/carely?retryWrites=true&w=majority
```

### Option 2: Switch Between Local and Atlas
```env
# Development (local)
MONGO_URI=mongodb://localhost:27017/carely

# Production (Atlas)
# MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net/carely?retryWrites=true&w=majority
```

### Option 3: Environment-Based
```javascript
// server/src/config/db.js
const MONGO_URI = process.env.NODE_ENV === 'production'
    ? process.env.MONGO_URI_ATLAS
    : process.env.MONGO_URI_LOCAL;
```

```env
# .env
NODE_ENV=development
MONGO_URI_LOCAL=mongodb://localhost:27017/carely
MONGO_URI_ATLAS=mongodb+srv://user:pass@cluster0.mongodb.net/carely?retryWrites=true&w=majority
```

---

## ✅ Final Checklist

- [ ] Connection string uses `mongodb+srv://` (not `mongodb://`)
- [ ] No port number in connection string
- [ ] Username and password are correct
- [ ] Special characters in password are URL-encoded
- [ ] IP address is whitelisted in Atlas Network Access
- [ ] Database user has correct permissions
- [ ] `.env` file is in `server/` directory
- [ ] `dotenv.config()` is called before database connection
- [ ] Server restarts after `.env` changes
- [ ] Connection works in MongoDB Compass
- [ ] Test endpoint returns `connected: true`

---

## 🆘 Still Having Issues?

### Check Server Logs
Look for these helpful error messages in your console:
- `💡 Troubleshooting ECONNREFUSED`
- `💡 Authentication failed`
- `💡 Port number error`

### Enable Mongoose Debug Mode
```javascript
// server/src/config/db.js
mongoose.set('debug', true); // See all MongoDB queries
```

### Verify Environment Variables
```javascript
// server/src/index.js
console.log('MONGO_URI:', process.env.MONGO_URI); // Check if loaded
```

### Contact Support
- **MongoDB Atlas Support**: https://support.mongodb.com/
- **Community Forums**: https://www.mongodb.com/community/forums/

---

## 🎉 Success!

Once connected, you should see:
```
✅ MongoDB Connected: cluster0-shard-00-00.abc123.mongodb.net
📊 Database: carely
Server running in development mode on port 5000
```

Your Carely app is now connected to MongoDB Atlas! 🚀
