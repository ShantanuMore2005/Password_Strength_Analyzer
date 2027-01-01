
const password = document.getElementById("password");
const strength = document.getElementById("strength");
const bar = document.getElementById("bar");
const suggestion = document.getElementById("suggestion");

const commonPasswords = [
    "password", "password123", "12345678",
    "qwerty123", "admin123", "iloveyou",
    "welcome123", "123456789"
];

// Save original checklist labels
["repeated", "sequential", "keyboard", "common"].forEach(id => {
    const item = document.getElementById(id);
    item.dataset.label = item.textContent;
});

function analyzePassword() {
    const p = password.value;

    const rules = {
        length: p.length >= 8,
        upper: /[A-Z]/.test(p),
        lower: /[a-z]/.test(p),
        number: /[0-9]/.test(p),
        special: /[^A-Za-z0-9]/.test(p)
    };

    Object.entries(rules).forEach(([id, passed]) => {
        document.getElementById(id)
            .classList.toggle("pass", passed);
    });

    const common = commonPasswords.includes(p.toLowerCase());
    
    // Advanced risk detection
const risks = {
    repeated: hasRepeatedCharacters(p),
    sequential: hasSequentialPattern(p),
    keyboard: hasKeyboardPattern(p),
    common: common
};

// Update risk checklist
Object.entries(risks).forEach(([id, detected]) => {
    const item = document.getElementById(id);

    item.classList.toggle("pass", !detected);

    item.textContent =
        item.dataset.label +
        (detected ? " - Risk detected" : " - No risk detected");
});
    

    let pool = 0;
    if (/[a-z]/.test(p)) pool += 26;
    if (/[A-Z]/.test(p)) pool += 26;
    if (/[0-9]/.test(p)) pool += 10;
    if (/[^A-Za-z0-9]/.test(p)) pool += 33;

    const entropy = p.length && pool
        ? Math.round(p.length * Math.log2(pool))
        : 0;

    let score = Object.values(rules).filter(Boolean).length;

    if (common) score = 0;

    let label;
    let color;

    if (!p) {
        label = "Enter a password";
        color = "#64748b";
        score = 0;
    } else if (common || p.length < 8) {
        label = "Weak";
        color = "#ef4444";
    } else if (score <= 3) {
        label = "Medium";
        color = "#f59e0b";
    } else if (score === 4) {
        label = "Strong";
        color = "#3b82f6";
    } else {
        label = "Very Strong";
        color = "#22c55e";
    }

    strength.textContent = label;
    bar.style.width = (score * 20) + "%";
    bar.style.background = color;

    document.getElementById("entropy").textContent =
        "Estimated entropy: " + entropy + " bits";

    if (!p) {
        suggestion.textContent = "Enter a password to begin.";
    } else if (common) {
        suggestion.textContent =
            "This is a commonly used password. Choose a unique one.";
    } else if (p.length < 8) {
        suggestion.textContent =
            "Use at least 8 characters for better security.";
    } else if (score < 5) {
        suggestion.textContent =
            "Add more character variety to improve your password.";
    } else {
        suggestion.textContent =
            "Good! Your password meets all basic checks.";
    }
}

password.addEventListener("input", function() {
    analyzePassword();

    const currentLength = password.value.length;

    document.getElementById("generatedLength").textContent =
        currentLength > 0
        ? "Current password length: " + currentLength + " characters"
        : "Current password length: 0 characters";
});

document.getElementById("toggle").onclick = function() {
    const hidden = password.type === "password";
    password.type = hidden ? "text" : "password";
    this.textContent = hidden ? "Hide" : "Show";
};

// Secure random integer using Web Crypto
function secureRandomInt(max) {
    const range = 0x100000000;
    const limit = range - (range % max);
    const values = new Uint32Array(1);

    do {
        crypto.getRandomValues(values);
    } while (values[0] >= limit);

    return values[0] % max;
}

function generatePassword() {

    // Random length between 8 and 12
    const length = secureRandomInt(5) + 8;

    const groups = [
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        "abcdefghijklmnopqrstuvwxyz",
        "0123456789",
        "!@#$%^&*()-_=+"
    ];

    let result = groups.map(group =>
        group[secureRandomInt(group.length)]
    );

    const all = groups.join("");

    while (result.length < length) {
        result.push(all[secureRandomInt(all.length)]);
    }

    // Cryptographically random shuffle
    for (let i = result.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);
        [result[i], result[j]] = [result[j], result[i]];
    }

    password.value = result.join("");

    // Display generated password length
    document.getElementById("generatedLength").textContent =
        "Generated password length: " + length + " characters";

    analyzePassword();
}

document.getElementById("generate").onclick =
    generatePassword;

document.getElementById("copy").onclick = async function() {
    if (!password.value) {
        suggestion.textContent = "Generate a password first.";
        return;
    }

    try {
        await navigator.clipboard.writeText(password.value);
        suggestion.textContent = "Password copied successfully.";
    } catch {
        suggestion.textContent = "Clipboard access unavailable.";
    }
};

// Detect repeated characters
function hasRepeatedCharacters(p) {
    return /(.)\1{2,}/.test(p);
}

// Detect sequential patterns
function hasSequentialPattern(p) {
    const sequences = [
        "0123456789",
        "abcdefghijklmnopqrstuvwxyz",
        "qwertyuiop",
        "asdfghjkl",
        "zxcvbnm"
    ];

    const lower = p.toLowerCase();

    return sequences.some(sequence => {
        for (let i = 0; i <= sequence.length - 4; i++) {
            if (lower.includes(sequence.substring(i, i + 4))) {
                return true;
            }
        }
        return false;
    });
}

// Detect keyboard patterns
function hasKeyboardPattern(p) {
    const patterns = [
        "qwerty", "asdfgh", "zxcvbn",
        "123456", "654321", "qazwsx",
        "1qaz", "2wsx"
    ];

    const lower = p.toLowerCase();

    return patterns.some(pattern =>
        lower.includes(pattern)
    );
}

analyzePassword();
