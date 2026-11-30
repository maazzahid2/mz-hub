
import {
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "./firebase.js";

// ACCOUNT ELEMENTS
const account = document.getElementById("account");
const accountopen = document.getElementById("accountopen");
const accountclose = document.getElementById("accountclose");

const registerform = document.getElementById("registerform");
const loginform = document.getElementById("loginform");

const authstatus = document.getElementById("authstatus");
const useraccount = document.getElementById("useraccount");
const useremail = document.getElementById("useremail");

const forgotpassword = document.getElementById("forgotpassword");
const logout = document.getElementById("logout");

function showStatus(message, error = false) {
  authstatus.textContent = message;
  authstatus.style.color = error ? "#ff8585" : "#63ddf5";
}

// OPEN AND CLOSE ACCOUNT
accountopen.onclick = () => {
  account.hidden = false;
};

accountclose.onclick = () => {
  account.hidden = true;
};

account.onclick = (e) => {
  if (e.target === account) account.hidden = true;
};

// REGISTER NEW ACCOUNT
registerform.onsubmit = async (e) => {
  e.preventDefault();

  const email = document.getElementById("regemail").value.trim();
  const password = document.getElementById("regpassword").value;

  try {
    showStatus("Creating your account...");

    await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    registerform.reset();
    showStatus("Account created successfully!");

  } catch (error) {
    showStatus(error.message, true);
  }
};

// LOGIN
loginform.onsubmit = async (e) => {
  e.preventDefault();

  const email = document.getElementById("loginemail").value.trim();
  const password = document.getElementById("loginpassword").value;

  try {
    showStatus("Logging in...");

    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    loginform.reset();
    showStatus("Login successful!");

  } catch (error) {
    showStatus(error.message, true);
  }
};

// FORGOT PASSWORD
forgotpassword.onclick = async () => {
  const email = document.getElementById("loginemail").value.trim();

  if (!email) {
    showStatus("Please enter your email address first.", true);
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showStatus("Password reset email sent. Check your inbox.");

  } catch (error) {
    showStatus(error.message, true);
  }
};

// LOGOUT
logout.onclick = async () => {
  try {
    await signOut(auth);
    showStatus("You have logged out successfully.");

  } catch (error) {
    showStatus(error.message, true);
  }
};

// CHECK LOGIN STATUS
onAuthStateChanged(auth, (user) => {
  if (user) {
    accountopen.textContent = "My Account";

    registerform.hidden = true;
    loginform.hidden = true;
    forgotpassword.hidden = true;

    useraccount.hidden = false;
    useremail.textContent = "Logged in: " + user.email;

  } else {
    accountopen.textContent = "Login / Register";

    registerform.hidden = false;
    loginform.hidden = false;
    forgotpassword.hidden = false;

    useraccount.hidden = true;
    useremail.textContent = "";
  }
});

// EXISTING CHAT SYSTEM (DEMO)
const chat = document.getElementById("chat");

document.querySelectorAll(".chatopen").forEach((button) => {
  button.onclick = () => chat.hidden = false;
});

document.getElementById("close").onclick = () => {
  chat.hidden = true;
};

chat.onclick = (e) => {
  if (e.target === chat) chat.hidden = true;
};

document.getElementById("file").onchange = (e) => {
  const file = e.target.files[0];

  document.getElementById("filename").textContent =
    file ? `Selected: ${file.name}` : "No file selected";
};

document.getElementById("chatform").onsubmit = (e) => {
  e.preventDefault();

  const message = document.getElementById("msg").value.trim();
  const file = document.getElementById("file").files[0];

  if (!message && !file) return;

  const bubble = document.createElement("p");
  bubble.className = "bubble";

  bubble.textContent = [
    message,
    file ? `Attachment: ${file.name}` : ""
  ].filter(Boolean).join(" — ");

  document.getElementById("messages").append(bubble);

  document.getElementById("msg").value = "";
  document.getElementById("file").value = "";
  document.getElementById("filename").textContent = "No file selected";

  alert("Chat is currently in demo mode. Firebase chat will be added separately.");
};

// PWA INSTALL
let deferred;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferred = e;
});

document.getElementById("install").onclick = async () => {
  if (deferred) {
    deferred.prompt();
    deferred = null;
  } else {
    alert("On Android Chrome, open menu ⋮ and choose Install app / Add to Home screen.");
  }
};

// SERVICE WORKER
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch((error) => console.error("Service Worker error:", error));
  });
      }
