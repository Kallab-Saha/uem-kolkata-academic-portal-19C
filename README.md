# UEM Kolkata Academic Portal

A static, browser-run version of the supplied portal. The HTML, CSS, data/storage layer, and interface logic are separated and linked.

## Project structure

```text
uem_kolkata_academic_portal/
├── index.html          # Main page; links all assets together
├── css/
│   └── styles.css      # Extracted custom styles
├── js/
│   ├── backend.js      # Demo data + browser localStorage read/write functions
│   └── app.js          # Portal interactions, login, navigation and rendering
├── .nojekyll           # Helps GitHub Pages serve the project as-is
└── README.md
```

## Run in VS Code

1. Extract the ZIP file.
2. Open the `uem_kolkata_academic_portal` folder in VS Code (not just the HTML file).
3. Install the **Live Server** extension if it is not installed.
4. Right-click `index.html` and select **Open with Live Server**.
5. Keep the folder structure unchanged. `index.html` loads `./css/styles.css`, then `./js/backend.js`, then `./js/app.js`.

You can also open `index.html` directly in a modern browser, although Live Server is recommended.

## Publish on GitHub Pages

1. Create a GitHub repository.
2. Upload the **contents of this folder** (so `index.html` is at the repository root).
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish and open the generated site URL.

## Important notes

- This is a static front-end demo. `backend.js` is a browser-side data/storage layer, not a Node.js server. It uses `localStorage`, so changes are saved in that browser on that device. GitHub Pages can host this version without a backend server.
- Demo credentials and student records are visible in client-side JavaScript. Do not use real passwords or private student information. For a real multi-user portal, replace this demo storage/authentication with a server API and database.
- Tailwind CSS is loaded from its CDN, so an internet connection is required for the Tailwind utility classes. The extracted custom CSS is local.
