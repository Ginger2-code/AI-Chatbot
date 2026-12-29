const chatsContainer = document.querySelector(".chats-container");
const container = document.querySelector(".container");
const promptForm = document.querySelector(".prompt-form");
const promptInput = promptForm.querySelector(".prompt-input");
const fileInput = promptForm.querySelector("#file-input");
const fileUploadWrapper = promptForm.querySelector(".file-upload-wrapper");
const themeToggle = document.querySelector("#theme-toggle-btn");


// API Setup
const API_URL = "api.php";


let typingInterval, controller;
const userData = { message: "", file: {} };
// store the history of bot
const chatHistory = [];

// Function to create message elements
const createMsgElement = (content, ...classes) => {
  const div = document.createElement("div");
  div.classList.add("message", ...classes);
  div.innerHTML = content;
  return div;
};

// Scroll to the bottom of the container
const scrollToBottom = () =>
  container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });

// Simulate typing effect for bot response
const typingEffect = (text, textElement, botMsgDiv) => {
  textElement.textContent = "";
  const words = text.split(" ");
  let wordIndex = 0;

  // Set an interval to type each word
  typingInterval = setInterval(() => {
    if (wordIndex < words.length) {
      textElement.textContent +=
        (wordIndex === 0 ? "" : " ") + words[wordIndex++];
      
      scrollToBottom();
    } else {
      clearInterval(typingInterval);
      botMsgDiv.classList.remove("loading");
      document.body.classList.remove("bot-responding");
    }
  }, 40);
};

// Make the call and generate the bot's response
const generateResponse = async (botMsgDiv) => {
  const textElement = botMsgDiv.querySelector(".message-text");
  // AbortController() is a built-in JavaScript Web API that allows you to cancel an operation that is still running.
  controller = new AbortController();

  // Add user message and file data to the chat history
  // ...reset => Collect remaining object properties
  chatHistory.push({
    role: "user",
    parts: [
      { text: userData.message },
      ...(userData.file.data
        ? [
            {
              inline_data: (({ fileName, isImage, ...reset }) => reset)(
                userData.file,
              ),
            },
          ]
        : []),
    ],
  });

  try {
    // send the chat history to the API to get a response
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: chatHistory }),
      signal: controller.signal,
    });

    const data = await response.json();
    if (!response.ok) {
      const message =
        typeof data.error === "string"
          ? data.error
          : data.error?.message || `Request failed (${response.status})`;
      throw new Error(message);
    }

    // Process the response text and display with typing effect
    const responseText = data.candidates[0].content.parts[0].text
      .replace(/\*\*([^*]+)\*\*/g, "$1") // bold
      .replace(/^#{1,6}\s+/gm, "") // headers (###, ##, #)
      .replace(/^\*\s+/gm, "- ") // bullet asterisks → dash
      .trim();
    typingEffect(responseText, textElement, botMsgDiv);
    
    chatHistory.push({ role: "model", parts: [{ text: responseText }] });

    console.log(chatHistory);
  } catch (error) {
    textElement.style.color = "#d62939";
    textElement.textContent = error.name === "AbortError" ? "Response generation stopped." : error.message;
    botMsgDiv.classList.remove("loading");
    document.body.classList.remove("bot-responding");

  }finally {
    userData.file = {};
  }
};

// Handle the form submission
const handleFormSubmit = (e) => {
  e.preventDefault();
  const userMessage = promptInput.value.trim();
  if (!userMessage || document.body.classList.contains("bot-responding")) return;

  promptInput.value = "";
  userData.message = userMessage;
  // classList is a JavaScript DOM property that allows you to access, add, remove, toggle, and check CSS classes on an HTML element.
  document.body.classList.add("bot-responding", "chats-active");
  fileUploadWrapper.classList.remove("active", "img-attached", "file-attached");

  // Generate user message HTML with optional file attachment
  const userMsgHTML = `
    <p class="message-text"></p>
    ${
      userData.file.data
        ? userData.file.isImage
          ? `<img src="data:${userData.file.mime_type};base64,${userData.file.data}" class="img-attachment" />`
          : `<p class="file-attachment"><span class="material-symbols-rounded">description</span>${userData.file.fileName}</p>`
        : ""
    }
  `;

  const userMsgDiv = createMsgElement(userMsgHTML, "user-message");

  userMsgDiv.querySelector(".message-text").textContent = userMessage;
  chatsContainer.appendChild(userMsgDiv);
  scrollToBottom();

  setTimeout(() => {
    // Generate bot message HTML and add in the chats container in after 5ms
    const botMsgHTML = ` <img src="img/Gemini.png" class="avatar"><p class="message-text">Just a sec...</p>`;
    const botMsgDiv = createMsgElement(botMsgHTML, "bot-message", "loading");
    chatsContainer.appendChild(botMsgDiv);
    scrollToBottom();
    generateResponse(botMsgDiv);
  }, 5);
};

// Handle file input change (file upload)
// "change" is an event that happens when the user changes the value of an HTML input element.
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;

  // startsWith() is a built-in JavaScript String method that checks whether a string begins with a particular character or word.
  // It returns either true or false.
  const isImage = file.type.startsWith("image/");
  const reader = new FileReader(file); // readAsDataURL() → A built-in method that reads the file as a Data URL.
  reader.readAsDataURL(file);

  reader.onload = (e) => {
    fileInput.value = "";
    const base64String = e.target.result.split(",")[1];
    fileUploadWrapper.querySelector(".file-preview").src = e.target.result;
    fileUploadWrapper.classList.add(
      "active",
      isImage ? "img-attached" : "file-attached",
    );

    // Store file data in userData obj
    userData.file = {
      fileName: file.name,
      data: base64String,
      mime_type: file.type,
      isImage,
    };
  };
});

// Cancel file Upload
document.querySelector("#cancel-file-btn").addEventListener("click", () => {
  userData.file  = {};
  fileUploadWrapper.classList.remove("active", "img-attached", "file-attached");
});

// Stop ongoing bot response 
document.querySelector("#stop-response-btn").addEventListener("click", () => {
  userData.file  = {};
  // abort() means to stop or cancel something before it finishes.
  controller?.abort();
  // clearInterval() is a built-in JavaScript function used to stop a timer that was previously created using setInterval().
  clearInterval(typingInterval);
  chatsContainer.querySelector(".bot-message.loading").classList.remove("loading");
  document.body.classList.remove("bot-responding");

  // setInterval() = Keep doing something repeatedly.
  // clearInterval() = Stop doing something repeatedly.
});

// Delete all chats
document.querySelector("#delete-chats-btn").addEventListener("click", () => {
  chatHistory.length = 0;
  chatsContainer.innerHTML = "";
  document.body.classList.remove("bot-responding", "chats-active");
});

// Handle suggestions click
document.querySelectorAll(".suggestions-item").forEach(item => {
  item.addEventListener("click", () => {
    promptInput.value = item.querySelector(".text").textContent;
    // dispatchEvent() is a JavaScript method that fires an event on an element.
    promptForm.dispatchEvent(new Event("submit"));
  });
});

// Show or hide the extra controls on mobile while the prompt is active.
document.addEventListener("click", ({ target }) => {
  if (!(target instanceof Element)) return;

  const wrapper = document.querySelector(".prompt-wrapper");
  const shouldHide =
    target.closest(".prompt-input") !== null ||
    (wrapper.classList.contains("hide-controls") &&
      ["add-file-btn", "stop-response-btn"].includes(target.id));

  wrapper.classList.toggle("hide-controls", shouldHide);
});


// Toggle dark/light theme
themeToggle.addEventListener("click", () => {
  const isLightTheme = document.body.classList.toggle("light-theme");
  localStorage.setItem("themeColor", isLightTheme ? "light_mode" : "dark_mode");
  themeToggle.textContent = isLightTheme ? "dark_mode" : "light_mode";
});

// Set initial theme from local storage
const isLightTheme = localStorage.getItem("themeColor") === "light_mode";
document.body.classList.toggle("light-theme", isLightTheme);
themeToggle.textContent = isLightTheme ? "dark_mode" : "light_mode";

promptForm.addEventListener("submit", handleFormSubmit);
promptForm
  .querySelector("#add-file-btn")
  .addEventListener("click", () => fileInput.click());
