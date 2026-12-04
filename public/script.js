const contactForm = document.getElementById('contact-form');
const submitBtn = document.getElementById('submit-btn');
const statusMessage = document.getElementById('status-message');

// Displays a success or error message below the form.
function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.className = `status ${isError ? 'error' : 'success'}`;
  statusMessage.hidden = false;
}

// Collects the form field values into an object matching HubSpot Contact properties.
function getFormPayload(form) {
  const formData = new FormData(form);
  return {
    firstname: formData.get('firstname'),
    lastname: formData.get('lastname'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    company: formData.get('company'),
  };
}

// Safely parses a fetch Response as JSON, returning null if the body is empty or not valid JSON.
async function parseJsonSafely(response) {
  const rawText = await response.text();
  if (!rawText) {
    return null;
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

// Sends the contact payload to the Express backend API and returns the parsed JSON response.
async function submitContactToBackend(payload) {
  const response = await fetch('/api/contacts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    if (response.status === 404 || response.status === 405 || !data) {
      throw new Error(
        `Backend API not reached (HTTP ${response.status}). Start the Express server with "npm start" and open http://localhost:3000 instead of Live Server.`
      );
    }
    throw new Error(data.error || 'Request failed');
  }

  if (!data) {
    throw new Error('Server returned an empty response instead of JSON.');
  }

  return data;
}

// Handles form submission, prevents page reload, and updates UI with HubSpot's response.
async function handleFormSubmit(event) {
  event.preventDefault();
  statusMessage.hidden = true;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    const payload = getFormPayload(contactForm);
    const result = await submitContactToBackend(payload);
    showStatus(`${result.message}\nHubSpot Contact ID: ${result.contactId}`);
    contactForm.reset();
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save to HubSpot';
  }
}

contactForm.addEventListener('submit', handleFormSubmit);
