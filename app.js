
import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  limit
} from "./firebase.js";

// ===================================
// ACCOUNT ELEMENTS
// ===================================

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

// ===================================
// STATUS MESSAGE
// ===================================

function showStatus(message, error = false) {
  if (!authstatus) return;

  authstatus.textContent = message;
  authstatus.style.color = error ? "#ff8585" : "#63ddf5";
}

// ===================================
// ACCOUNT OPEN / CLOSE
// ===================================

accountopen.onclick = () => {
  account.hidden = false;
};

accountclose.onclick = () => {
  account.hidden = true;
};

account.onclick = (event) => {
  if (event.target === account) {
    account.hidden = true;
  }
};

// ===================================
// REGISTER
// ===================================

registerform.onsubmit = async (event) => {
  event.preventDefault();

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
    console.error("Registration error:", error);
    showStatus(error.message, true);
  }
};

// ===================================
// LOGIN
// ===================================

loginform.onsubmit = async (event) => {
  event.preventDefault();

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
    console.error("Login error:", error);
    showStatus(error.message, true);
  }
};

// ===================================
// FORGOT PASSWORD
// ===================================

forgotpassword.onclick = async () => {
  const email = document.getElementById("loginemail").value.trim();

  if (!email) {
    showStatus("Please enter your email address first.", true);
    return;
  }

  try {
    showStatus("Sending password reset email...");

    await sendPasswordResetEmail(auth, email);

    showStatus("Password reset email sent. Check your inbox.");

  } catch (error) {
    console.error("Password reset error:", error);
    showStatus(error.message, true);
  }
};

// ===================================
// LOGOUT
// ===================================

logout.onclick = async () => {
  try {
    await signOut(auth);
    showStatus("You have logged out successfully.");

  } catch (error) {
    console.error("Logout error:", error);
    showStatus(error.message, true);
  }
};

// ===================================
// CHAT ELEMENTS
// ===================================

const chat = document.getElementById("chat");
const closeChat = document.getElementById("close");

const chatForm = document.getElementById("chatform");
const messageInput = document.getElementById("msg");
const messagesBox = document.getElementById("messages");

const fileInput = document.getElementById("file");
const filename = document.getElementById("filename");

const sendButton = chatForm.querySelector('button[type="submit"]');

let currentUser = null;
let stopMessagesListener = null;

// ===================================
// OPEN CHAT
// ===================================

document.querySelectorAll(".chatopen").forEach((button) => {
  button.onclick = () => {

    if (!currentUser) {
      account.hidden = false;
      showStatus("Please login to use MZ HUB Chat.", true);
      return;
    }

    chat.hidden = false;
    messageInput.focus();

    startMessagesListener();
  };
});

// ===================================
// CLOSE CHAT
// ===================================

closeChat.onclick = () => {
  chat.hidden = true;
};

chat.onclick = (event) => {
  if (event.target === chat) {
    chat.hidden = true;
  }
};

// ===================================
// FILE PICKER
// ===================================

fileInput.onchange = () => {
  const file = fileInput.files[0];

  filename.textContent = file
    ? "Selected: " + file.name + " (upload not available yet)"
    : "No file selected";
};

// ===================================
// DISPLAY MESSAGES
// ===================================

function displayMessages(snapshot) {

  messagesBox.replaceChildren();

  if (snapshot.empty) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "hint";
    emptyMessage.textContent = "No messages yet. Start the conversation!";
    messagesBox.appendChild(emptyMessage);
    return;
  }

  const documents = [...snapshot.docs].reverse();

  documents.forEach((doc) => {

    const data = doc.data();

    const bubble = document.createElement("p");
    bubble.className = "bubble";

    const sender = document.createElement("strong");

    sender.textContent =
      data.uid === currentUser?.uid
        ? "You: "
        : "Member: ";

    const messageText = document.createElement("span");
    messageText.textContent = data.text || "";

    bubble.appendChild(sender);
    bubble.appendChild(messageText);

    messagesBox.appendChild(bubble);
  });

  messagesBox.scrollTop = messagesBox.scrollHeight;
}

// ===================================
// FIRESTORE REAL-TIME LISTENER
// ===================================

function startMessagesListener() {

  if (!currentUser) return;

  if (stopMessagesListener) {
    stopMessagesListener();
    stopMessagesListener = null;
  }

  messagesBox.textContent = "Loading messages...";

  const messagesQuery = query(
    collection(db, "messages"),
    orderBy("createdAt", "desc"),
    limit(100)
  );

  stopMessagesListener = onSnapshot(
    messagesQuery,

    (snapshot) => {
      console.log("Messages loaded:", snapshot.size);
      displayMessages(snapshot);
    },

    (error) => {
      console.error("Chat loading error:", error);

      messagesBox.textContent =
        "Chat loading error: " + error.message;
    }
  );
}

// ===================================
// SEND MESSAGE
// ===================================

chatForm.onsubmit = async (event) => {

  event.preventDefault();

  if (!currentUser) {
    alert("Please login before sending messages.");
    return;
  }

  const message = messageInput.value.trim();
  const selectedFile = fileInput.files[0];

  if (!message) {
    if (selectedFile) {
      alert("File upload will be added in a future update.");
    }
    return;
  }

  if (selectedFile) {
    alert("Text message will be sent. File upload is not available yet.");
  }

  try {

    sendButton.disabled = true;
    sendButton.textContent = "Sending...";

    console.log("Sending message:", message);

    const savedMessage = await addDoc(
      collection(db, "messages"),
      {
        uid: currentUser.uid,
        text: message,
        createdAt: serverTimestamp()
      }
    );

    console.log("Firebase saved message ID:", savedMessage.id);

    alert("Firebase Saved! ID: " + savedMessage.id);

    messageInput.value = "";
    fileInput.value = "";
    filename.textContent = "No file selected";

  } catch (error) {

    console.error("Message sending error:", error);

    alert(
      "Message could not be sent:\n" +
      error.code + "\n" +
      error.message
    );

  } finally {

    sendButton.disabled = false;
    sendButton.textContent = "Send Message";
  }
};

// ===================================
// CHECK LOGIN STATUS
// ===================================

onAuthStateChanged(auth, (user) => {

  currentUser = user;

  if (user) {

    accountopen.textContent = "My Account";

    registerform.hidden = true;
    loginform.hidden = true;
    forgotpassword.hidden = true;

    useraccount.hidden = false;
    useremail.textContent = "Logged in: " + user.email;

    startMessagesListener();

  } else {

    accountopen.textContent = "Login / Register";

    registerform.hidden = false;
    loginform.hidden = false;
    forgotpassword.hidden = false;

    useraccount.hidden = true;
    useremail.textContent = "";

    if (stopMessagesListener) {
      stopMessagesListener();
      stopMessagesListener = null;
    }

    messagesBox.replaceChildren();
  }
});

// ===================================
// PWA INSTALL
// ===================================

let deferred;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferred = event;
});

document.getElementById("install").onclick = async () => {

  if (deferred) {
    deferred.prompt();
    deferred = null;

  } else {
    alert(
      "On Android Chrome, open menu ⋮ and choose Install app / Add to Home screen."
    );
  }
};

// ===================================
// SERVICE WORKER
// ===================================

if (
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http")
) {

  window.addEventListener("load", () => {

    navigator.serviceWorker.register("./sw.js")
      .catch((error) => {
        console.error("Service Worker error:", error);
      });

  });
}
