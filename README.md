# Child as Avenger

Students enter a first name, goal and squad. The page builds their armor, adds them to the team and lowers the Evil meter.
Data flow: page -> Apps Script -> Google Sheet (in your Drive) -> GitHub Action -> `data/avengers.json` -> live site.

## 1. Google Sheet and Apps Script
1. Open the sheet in your Drive that you want to use as the database (or create a new one).
2. Extensions > Apps Script. Paste `apps-script/Code.gs` and save.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the `/exec` URL.
4. Open the `/exec` URL in a browser. You should see `[]`. An `Avengers` tab is created in the sheet.
   Do not add your own header row to that tab. The script creates it.

## 2. Connect the page
In `index.html` find `var SHEET_URL = '';` and paste the `/exec` URL between the quotes.

## 3. GitHub repo and deploy
```
git init -b main
git add .
git commit -m "Child as Avenger"
git remote add origin https://github.com/<your-user>/child-avengers.git
git push -u origin main
```
1. Repo Settings > Pages > Source: GitHub Actions.
2. Repo Settings > Secrets and variables > Actions > New secret: name `SHEET_URL`, value = the `/exec` URL.
3. Actions tab > "Sync sheet and deploy" > Run workflow.

The workflow runs on every push, every 6 hours, and on demand. It pulls the sheet into `data/avengers.json`, commits it and deploys the site.

## Notes
- Edit or delete rows in the sheet to moderate the team. The next sync updates the site.
- Use first names only. The repo and the site are public.
- If you change the Apps Script code, use Deploy > Manage deployments > Edit > New version. The URL stays the same.
