import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getFirestore, collection, addDoc, onSnapshot, query, 
    orderBy, doc, deleteDoc, updateDoc, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBlQJxFdZeARVG4k7o25f6iA9DcWfMvB9Y",
    authDomain: "my-login-and-sign-up-page.firebaseapp.com",
    projectId: "my-login-and-sign-up-page",
    storageBucket: "my-login-and-sign-up-page.firebasestorage.app",
    messagingSenderId: "207271340986",
    appId: "1:207271340986:web:f5e7492f081608418acb83",
    measurementId: "G-MX77JV5XGB"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const quoteCollection = collection(db, "quotes");

const quoteInput = document.getElementById("quoteInput");
const addbtn = document.getElementById("addBtn");
const quoteList = document.getElementById("quoteList");

// --- ADD QUOTE ---
addbtn.addEventListener("click", async () => {
    const val = quoteInput.value.trim();
    if (val === "") {
        quoteInput.classList.add('error-shake');
        setTimeout(() => quoteInput.classList.remove('error-shake'), 500);
        return;
    }
    try {
        await addDoc(quoteCollection, { quote: val, time: serverTimestamp() });
        quoteInput.value = "";
    } catch (e) { console.error(e); }
    quoteInput.value="";
});

// --- REAL-TIME DISPLAY & BUTTON LOGIC ---
const q = query(quoteCollection, orderBy("time", "desc"));

onSnapshot(q, (snapshot) => {
    quoteList.innerHTML = "";
    snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = docSnap.id;

        const li = document.createElement("li");
        
        const textSpan = document.createElement("span");
        textSpan.textContent = data.quote;

        const btnGroup = document.createElement("div");
        btnGroup.className = "btn-group";

        // Professional Edit Button
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.addEventListener("click", () => handleEdit(id, data.quote));

        // Professional Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => handleDelete(id));

        btnGroup.append(editBtn, deleteBtn);
        li.append(textSpan, btnGroup);
        quoteList.appendChild(li);
    });
});

// --- PROFESSIONAL EDIT POPUP ---
async function handleEdit(id, oldQuote) {
    const { value: newQuote } = await Swal.fire({
        title: 'Update Your Wisdom',
        input: 'textarea',
        inputValue: oldQuote,
        background: 'rgba(20, 20, 35, 0.95)',
        color: '#fff',
        showCancelButton: true,
        confirmButtonColor: '#00f2fe',
        cancelButtonColor: '#ff4757',
        confirmButtonText: 'Save Changes',
        backdrop: `rgba(0,0,0,0.6) blur(8px)`
    });

    if (newQuote && newQuote.trim() !== "" && newQuote !== oldQuote) {
        await updateDoc(doc(db, "quotes", id), {
            quote: newQuote.trim(),
            lastUpdated: serverTimestamp()
        });
    }
}

// --- PROFESSIONAL DELETE CONFIRMATION ---
async function handleDelete(id) {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to undo this action!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff4757',
        cancelButtonColor: '#4facfe',
        confirmButtonText: 'Yes, delete it!',
        background: 'rgba(20, 20, 35, 0.95)',
        color: '#fff',
        backdrop: `rgba(0,0,0,0.6) blur(8px)`
    });

    if (result.isConfirmed) {
        await deleteDoc(doc(db, "quotes", id));
        Swal.fire({
            title: 'Deleted!',
            icon: 'success',
            background: '#1e293b',
            color: '#fff',
            timer: 1000,
            showConfirmButton: false
        });
    }
}