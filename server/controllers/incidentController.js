import mongoose from "mongoose";
import Incident from "../models/Incident.js";

// Create Incident
export const createIncident = async (req, res, next) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "service",
      "assignedTo",
    ];
    const incidentData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        incidentData[field] = req.body[field];
      }
    }

    const incident = await Incident.create(incidentData);

    res.status(201).json({
      success: true,
      message: "Incident created successfully",
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Incidents
export const getIncidents = async (req, res, next) => {
  try {
    const { severity, status } = req.query;

    const filter = {};

    if (severity) filter.severity = severity;
    if (status) filter.status = status;

    const incidents = await Incident.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    next(error);
  }
};

// Get Single Incident
export const getIncidentById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

// Update Incident
export const updateIncident = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "service",
      "assignedTo",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided",
      });
    }

    const incident = await Incident.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Incident updated successfully",
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Incident
export const deleteIncident = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findByIdAndDelete(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Incident deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
