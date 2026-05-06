// Replace this with your actual Gemini API Key
const GEMINI_API_KEY = 'YOUR_API_KEY_HERE';

let currentComplaintData = null;
let currentAiQuestion = null;

// Function to handle initial form submission and call Gemini API
async function submitComplaint(e) {
  e.preventDefault();

  // Get form values
  const name = document.getElementById('name').value.trim();
  const city = document.getElementById('city').value.trim();
  const mobile = document.getElementById('mobile').value.trim();
  const complaintText = document.getElementById('complaint').value.trim();

  // Basic validation
  if (!name || !city || !mobile || !complaintText) {
    alert("Please fill all fields");
    return;
  }

  // Store current data temporarily
  currentComplaintData = {
    id: Date.now().toString(),
    name,
    city,
    mobile,
    complaintText,
    date: new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  };

  // UI changes for loading state
  const submitBtn = document.getElementById('submitBtn');
  const btnText = document.getElementById('submitBtnText');
  const loadingText = document.getElementById('submitLoading');
  
  submitBtn.disabled = true;
  btnText.style.display = 'none';
  loadingText.style.display = 'inline';

  try {
    // Call Gemini API to generate a follow-up question
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are an assistant for a local complaint registration platform. Based on the following user complaint, ask ONE brief and specific follow-up question to get more necessary details to help resolve it. Return ONLY the question text without any extra conversational text.\n\nComplaint: "${complaintText}"`
          }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error('API Request Failed');
    }

    const data = await response.json();
    currentAiQuestion = data.candidates[0].content.parts[0].text.trim();

    // Show the AI Question form
    document.getElementById('complaintForm').style.display = 'none';
    const aiForm = document.getElementById('aiQuestionForm');
    aiForm.style.display = 'block';
    document.getElementById('aiQuestionText').innerText = currentAiQuestion;

  } catch (error) {
    console.error("Error generating question:", error);
    alert("Failed to generate AI question. Please check your API key or network connection.");
    
    // Revert UI if error
    submitBtn.disabled = false;
    btnText.style.display = 'inline';
    loadingText.style.display = 'none';
  }
}

// Function to handle the final submission with the AI answer
function finalSubmitComplaint(e) {
  e.preventDefault();

  const aiAnswer = document.getElementById('aiAnswer').value.trim();

  if (!aiAnswer) {
    alert("Please provide an answer to the follow-up question.");
    return;
  }

  // Add the AI Question and Answer to the complaint object
  currentComplaintData.aiQuestion = currentAiQuestion;
  currentComplaintData.aiAnswer = aiAnswer;

  // Get existing complaints or initialize empty array
  let complaints = [];
  const storedComplaints = localStorage.getItem('complaints');
  if (storedComplaints) {
    try {
      complaints = JSON.parse(storedComplaints);
    } catch (err) {
      console.error("Error parsing complaints", err);
    }
  }

  // Add new complaint
  complaints.unshift(currentComplaintData); // Add to the beginning to show newest first

  // Save back to local storage
  localStorage.setItem('complaints', JSON.stringify(complaints));

  // Show success toast
  showToast();

  // Reset forms and variables
  document.getElementById('complaintForm').reset();
  document.getElementById('aiQuestionForm').reset();
  currentComplaintData = null;
  currentAiQuestion = null;

  // Redirect to homepage after a short delay
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1500);
}

// Function to load and display complaints
function loadComplaints() {
  const container = document.getElementById('complaintsContainer');
  if (!container) return; // Not on the homepage

  let complaints = [];
  const storedComplaints = localStorage.getItem('complaints');
  
  if (storedComplaints) {
    try {
      complaints = JSON.parse(storedComplaints);
    } catch (err) {
      console.error("Error parsing complaints", err);
    }
  }

  // Clear container
  container.innerHTML = '';

  if (complaints.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
        <h3>No Complaints Yet</h3>
        <p>Be the first to file a complaint.</p>
        <a href="add-complaint.html" class="btn-primary" style="display: inline-block; margin-top: 1rem; text-decoration: none; padding: 0.5rem 1rem; background: var(--primary); color: white; border-radius: 0.5rem; transition: transform 0.2s;">File Complaint</a>
      </div>
    `;
    return;
  }

  // Render complaints
  complaints.forEach(item => {
    const card = document.createElement('div');
    card.className = 'complaint-card';
    
    // SVGs for icons
    const userIcon = `<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>`;
    const locationIcon = `<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>`;
    const phoneIcon = `<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>`;
    
    let aiQASection = '';
    if (item.aiQuestion && item.aiAnswer) {
      aiQASection = `
        <div class="ai-qa-section" style="margin-top: 1rem; padding: 1rem; background: var(--bg-color); border-radius: 0.5rem; border: 1px solid var(--border-color);">
          <div style="font-weight: 600; color: var(--primary); margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            AI Follow-up
          </div>
          <div style="margin-bottom: 0.5rem; font-size: 0.9rem;"><strong>Q:</strong> ${escapeHtml(item.aiQuestion)}</div>
          <div style="font-size: 0.9rem; color: var(--text-muted);"><strong>A:</strong> ${escapeHtml(item.aiAnswer)}</div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="complaint-header">
        <div class="complaint-name">${userIcon} ${escapeHtml(item.name)}</div>
        <div class="complaint-date">${escapeHtml(item.date)}</div>
      </div>
      <div class="complaint-body">
        <div class="complaint-text">${escapeHtml(item.complaintText)}</div>
        ${aiQASection}
      </div>
      <div class="complaint-meta">
        <div class="meta-item">${locationIcon} ${escapeHtml(item.city)}</div>
        <div class="meta-item">${phoneIcon} ${escapeHtml(item.mobile)}</div>
      </div>
    `;
    
    container.appendChild(card);
  });
}

// Helper to escape HTML and prevent XSS
function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Function to show toast notification
function showToast() {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}
