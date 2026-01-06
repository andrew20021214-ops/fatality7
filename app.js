// Sound Effect
// Short beep base64
const beepSound = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2Cf");

function playClickSound() {
    try {
        beepSound.currentTime = 0;
        beepSound.play();
    } catch (e) {
        console.log("Audio play failed (user interaction required first)");
    }
}

// Copy Fatality Script Logic
async function copyScript(fileName = 'script.txt', btnEl) {
    playClickSound();
    if (window.location && window.location.protocol === 'file:') {
        alert('Откройте сайт через локальный сервер (http://localhost), иначе браузер блокирует чтение файлов.');
        return;
    }
    try {
        console.log(`Attempting to fetch: ${fileName}`);
        const response = await fetch(fileName);
        console.log(`Fetch response status: ${response.status}`);
        
        if (!response.ok) {
            throw new Error('Script file not found');
        }
        const text = await response.text();
        console.log(`Fetched text length: ${text.length}`);
        
        // Try modern clipboard API
        try {
            await navigator.clipboard.writeText(text);
        } catch (clipboardErr) {
            // Fallback for some browsers or contexts
            console.warn('Clipboard API failed, trying fallback:', clipboardErr);
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-9999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        
        const btn = btnEl || document.querySelector('.copy-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        btn.style.backgroundColor = '#28a745';
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.backgroundColor = '';
        }, 2000);
    } catch (err) {
        console.error('Failed to copy:', err);
        alert('Failed to load script file. Please ensure the file exists in the directory.');
    }
}

// Obfuscator Logic
// Helper functions from Fatality v5
function hexEncode(str) {
    let hex = '';
    for(let i = 0; i < str.length; i++) {
        hex += ('0' + str.charCodeAt(i).toString(16)).slice(-2);
    }
    return hex;
}

function genJunk(n=15) {
    const p = [
        'local _=tick()',
        'for i=1,1 do break end',
        'if false then end',
        'local t={}',
        'spawn(function()end)',
        'math.randomseed(tick())',
        'local x=0;x=nil'
    ];
    let j = ''; 
    for(let i=0;i<n;i++) j+=p[Math.floor(Math.random()*p.length)]+'\n';
    return j;
}

function xorStr(s,k) {
    let r='';
    for(let i=0;i<s.length;i++) 
        r+=String.fromCharCode(s.charCodeAt(i)^k.charCodeAt(i%k.length));
    return r;
}

function genKey(l=24) {
    const c='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let k='';
    for(let i=0;i<l;i++) k+=c[Math.floor(Math.random()*c.length)];
    return k;
}

function escapeLua(s) {
    return s.replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n');
}

function obfuscateCode() {
    playClickSound();
    const input = document.getElementById('inputCode').value;
    if(!input.trim()) {
        alert('Please enter some code!');
        return;
    }

    const key = genKey();
    const xored = xorStr(input, key);
    const hexed = hexEncode(xored);
    const junk1 = genJunk(12+Math.floor(Math.random()*8));
    const junk2 = genJunk(10+Math.floor(Math.random()*6));

    // RACERX/Velocity compatible code
    const obfCode = `--Secured by Fatality obfuscator v5
local k="${escapeLua(key)}"
local h="`+hexed+`"
${junk1}
local function h2b(h)
    local s=""
    for i=1,#h,2 do
        s=s..string.char(tonumber(h:sub(i,i+1),16))
    end
    return s
end
local function d(s)
    local r=""
    for i=1,#s do
        r=r..string.char(bit32.bxor(string.byte(s,i),string.byte(k,(i-1)%#k+1)))
    end
    return r
end
${junk2}
pcall(loadstring(d(h2b(h))))`;

    document.getElementById('outputCode').value = obfCode;
}

function copyOutput() {
    playClickSound();
    const output = document.getElementById('outputCode');
    output.select();
    document.execCommand('copy');
    
    const btn = document.querySelector('.copy-output-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
    }, 2000);
}

// Search Functionality
function searchScripts() {
    const input = document.getElementById('searchInput');
    const filter = input.value.toUpperCase();
    const cards = document.querySelectorAll('.script-card');

    cards.forEach(card => {
        const title = card.querySelector('.card-title h3').innerText;
        const game = card.querySelector('.game-name').innerText;
        
        if (title.toUpperCase().indexOf(filter) > -1 || game.toUpperCase().indexOf(filter) > -1) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
}

// Review Submission Logic
async function submitReview(event) {
    event.preventDefault();
    playClickSound();

    const username = document.getElementById('username').value;
    const scriptName = document.getElementById('scriptSelect').value;
    const comment = document.getElementById('comment').value;
    
    // Get rating
    let rating = 0;
    const stars = document.getElementsByName('rating');
    for (const star of stars) {
        if (star.checked) {
            rating = parseInt(star.value);
            break;
        }
    }

    if (rating === 0) {
        alert('Please select a star rating.');
        return;
    }

    // Build visual stars string for Discord
    let starsVisual = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            starsVisual += "★"; // Filled star
        } else {
            starsVisual += "☆"; // Empty star
        }
    }

    // Changed to use local API route instead of hardcoded webhook
    const apiUrl = "/api/submit-review";

    const payload = {
        username: username,
        scriptName: scriptName,
        rating: rating,
        comment: comment,
        starsVisual: starsVisual
    };

    const submitBtn = document.querySelector('.submit-btn');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Review Sent!';
            submitBtn.style.backgroundColor = '#28a745';
            document.getElementById('reviewForm').reset();
            setTimeout(() => {
                submitBtn.innerHTML = originalBtnText;
                submitBtn.style.backgroundColor = '';
                submitBtn.disabled = false;
            }, 3000);
        } else {
            throw new Error('API request failed');
        }
    } catch (error) {
        console.error('Error sending review:', error);
        submitBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Failed to Send';
        submitBtn.style.backgroundColor = '#dc3545';
        setTimeout(() => {
            submitBtn.innerHTML = originalBtnText;
            submitBtn.style.backgroundColor = '';
            submitBtn.disabled = false;
        }, 3000);
        alert('Failed to send review. Please check your internet connection or try again later.');
    }
}
