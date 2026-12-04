const HUBSPOT_CONTACTS_URL = 'https://api.hubapi.com/crm/v3/objects/contacts';

// Reads the HubSpot Private App access token from .env and fails early if it is missing.
function getHubSpotToken() {
  const token = process.env.HUBSPOT_ACCESS_TOKEN?.trim();
  if (!token) {
    const error = new Error(
      'Missing HUBSPOT_ACCESS_TOKEN in .env. Add your HubSpot Private App token and restart the server.'
    );
    error.statusCode = 500;
    throw error;
  }
  return token;
}

// Filters and maps form inputs into HubSpot's standard Contact internal property names.
function buildContactProperties(contactData) {
  const allowedFields = ['email', 'firstname', 'lastname', 'phone', 'company'];
  const properties = {};

  for (const field of allowedFields) {
    const value = contactData?.[field];
    if (typeof value === 'string' && value.trim() !== '') {
      properties[field] = value.trim();
    }
  }

  return properties;
}

// Sends a POST request to HubSpot's CRM v3 Contacts API to create a new Contact record.
async function createHubSpotContact(contactData) {
  const token = getHubSpotToken();
  const properties = buildContactProperties(contactData);

  // HubSpot's CRM v3 API expects all Contact fields wrapped inside a "properties" object.
  const response = await fetch(HUBSPOT_CONTACTS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ properties }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      response.status === 409
        ? `A contact with this email already exists in HubSpot. (${data.message || '409 Conflict'})`
        : data.message || `HubSpot API error (status ${response.status})`
    );
    error.statusCode = response.status;
    error.details = data;
    throw error;
  }

  return data;
}

module.exports = {
  buildContactProperties,
  createHubSpotContact,
};
