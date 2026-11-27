
const AUTH_USERS_KEY = "studyflow_demo_users";

const AUTH_SESSION_KEY = "studyflow_demo_session";

const readUsers = () => {

    try {
        return JSON.parse(localStorage.getItem(AUTH_USERS_KEY)) || [];
    } catch {
        return [];
    }
};

// Hash the demo password in the browser.
const hashPassword = async (password) => {

    const bytes = new TextEncoder().encode(password);

    const digest = await crypto.subtle.digest("SHA-256", bytes);

    return [...new Uint8Array(digest)]
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
};

if (location.pathname.endsWith("login.html")) {

    if (localStorage.getItem(AUTH_SESSION_KEY)) {
        location.replace("index.html");
    }

    const form = document.getElementById("authForm");

    const title = document.getElementById("authTitle");

    const subtitle = document.getElementById("authSubtitle");

    const submit = document.getElementById("authSubmit");

    const switchText = document.getElementById("switchText");

    const switchButton = document.getElementById("switchButton");

    const message = document.getElementById("authMessage");

    let mode = "login";

    // Switch between login and registration.
    switchButton.addEventListener("click", () => {

        mode = mode === "login" ? "register" : "login";

        title.textContent =
            mode === "login" ? "Welcome back" : "Create your account";

        subtitle.textContent =
            mode === "login"
                ? "Log in to continue to your study workspace."
                : "Create a demo account to start using StudyFlow.";

        submit.textContent =
            mode === "login" ? "Log in" : "Create account";

        switchText.textContent =
            mode === "login"
                ? "New to StudyFlow? "
                : "Already have an account? ";

        switchButton.textContent =
            mode === "login" ? "Create account" : "Log in";

        message.textContent = "";
    });

    // Login or register.
    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        message.textContent = "";

        const email = document.getElementById("authEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("authPassword").value;

        if (password.length < 6) {

            message.textContent =
                "Use a password with at least 6 characters.";

            return;
        }

        const users = readUsers();

        const passwordHash = await hashPassword(password);

        if (mode === "register") {

            if (users.some(user => user.email === email)) {

                message.textContent =
                    "Account already exists. Please log in.";

                return;
            }

            users.push({
                email,
                passwordHash
            });

            localStorage.setItem(
                AUTH_USERS_KEY,
                JSON.stringify(users)
            );

        } else {

            const user = users.find(item =>
                item.email === email &&
                item.passwordHash === passwordHash
            );

            if (!user) {

                message.textContent =
                    "Email or password is incorrect.";

                return;
            }
        }

        localStorage.setItem(AUTH_SESSION_KEY, email);

        location.replace("index.html");
    });
}
