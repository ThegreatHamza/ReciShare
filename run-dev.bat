@echo off
echo Starting ReciShare development server...

if not exist node_modules (
    echo Installing dependencies...
    call npm install
)

echo Starting Vite dev server...
call npm run dev

pause

