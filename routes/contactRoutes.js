const express = require('express');
const { createHubSpotContact } = require('../services/hubspotService');

const router = express.Router();

// Handles POST /api/contacts requests by validating input and sending the contact to HubSpot.
async function handleCreateContact(req, res) {
  const { email, firstname, lastname, phone, company } = req.body || {};

  // Email is the primary unique identifier HubSpot uses to avoid duplicate contacts.
  if (typeof email !== 'string' || email.trim() === '') {
    return res.status(400).json({
      error: 'Email is required to create a contact in HubSpot.',
    });
  }

  try {
    const hubspotContact = await createHubSpotContact({
      email,
      firstname,
      lastname,
      phone,
      company,
    });

    return res.status(201).json({
      message: 'Contact created in HubSpot CRM!',
      contactId: hubspotContact.id,
      properties: hubspotContact.properties,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      error: error.message || 'Failed to create contact in HubSpot.',
    });
  }
}

router.post('/contacts', handleCreateContact);

module.exports = router;
