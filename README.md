# ApexCBT — JEE & NEET CBT Platform (100% Vercel Native, Zero Supabase)

Clean JEE Main & NEET UG Computer-Based Test platform with **simple Username + Password login**, authentic **NTA CBT exam UI**, **3-warning anti-cheat auto-submit**, **strict one-time attempt**, **single `.json` test upload**, and **categorized Admin result reports**.

## 3-Minute Vercel Deployment
1. Push this folder to a GitHub repository.
2. **Deploy Student Site** on [vercel.com](https://vercel.com):
   - Import repo → Environment Variables:
     - `VITE_PORTAL_MODE` = `student`
     - `AUTH_SECRET` = any random secret string
3. **Deploy Admin Site** on [vercel.com](https://vercel.com):
   - Import the **same** repo again → Environment Variables:
     - `VITE_PORTAL_MODE` = `admin`
     - `ADMIN_USERNAME` = `admin` (or your chosen username)
     - `ADMIN_PASSWORD` = your strong admin password
     - `AUTH_SECRET` = same secret string
4. **Connect 1-Click Free Storage** (so Admin & Student sites share tests & results):
   - In Vercel Dashboard → **Storage** → **Create Database** → **Upstash Redis** (Free tier).
   - Click **Connect Project** and attach that SAME Redis database to **both** your Student project and Admin project, then click **Redeploy** on both.
