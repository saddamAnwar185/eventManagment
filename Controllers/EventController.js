import { Cloudnary } from "../lib/Cloudnary.js";
import { Events } from "../Model/EventModel.js";

export const handlePostEvent = async (req, res) => {
  try {
    const { title, description, date, location, maxParticipants, userId } = req.body;
    const file = req.files?.file;

    if (!title || !description || !date || !location || !file || !maxParticipants) {
      return res.status(400).json({
        success: false,
        message: "All fields including image and maxParticipants are required.",
      });
    }

    if (isNaN(maxParticipants) || Number(maxParticipants) < 1) {
      return res.status(400).json({
        success: false,
        message: "maxParticipants must be a number greater than 0.",
      });
    }

    const result = await Cloudnary.uploader.upload(
      file.tempFilePath || file.path,
      {
        folder: "event_images",
      }
    );

    const newEvent = new Events({
      title,
      description,
      date,
      location,
      maxParticipants: Number(maxParticipants),
      createdBy: userId,
      image: {
        secure_url: result.secure_url,
        public_id: result.public_id,
      },
    });

    await newEvent.save();

    return res.status(201).json({
      success: true,
      message: "Event created successfully.",
      event: newEvent,
    });

  } catch (error) {
    console.error("Error creating event:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const handleShowAllEvents = async (req, res) => {
  try {
    const events = await Events.find()
      .populate("createdBy", "name email profilePic")
      .populate("joinedParticipants.user", "name email profilePic")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "All events fetched successfully.",
      events,
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const handleJoinEvent = async (req, res) => {
  try {
    const { eventId, userId } = req.body;

    if (!eventId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Event ID and User ID are required.",
      });
    }

    const event = await Events.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const alreadyJoined = event.joinedParticipants.some(
      (p) => p.user.toString() === userId
    );

    if (alreadyJoined) {
      return res.status(400).json({
        success: false,
        message: "You have already joined this event.",
      });
    }

    if (event.joinedParticipants.length >= event.maxParticipants) {
      return res.status(403).json({
        success: false,
        message: "Sorry, this event is full. Maximum number of participants reached.",
      });
    }

    event.joinedParticipants.push({
      user: userId,
      joinedAt: new Date(),
    });

    await event.save();

    return res.status(200).json({
      success: true,
      message: "You have successfully joined the event.",
      event,
    });

  } catch (error) {
    console.error("Error joining event:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const handleShowYourJoinedEvents = async (req, res) => {
  try {
    const userId = req.params.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. User ID not found.",
      });
    }

    const events = await Events.find({
      "joinedParticipants.user": userId,
    })
      .populate("createdBy", "name email profilePic")
      .populate("joinedParticipants.user", "name email profilePic")
      .sort({ date: 1 });

    return res.status(200).json({
      success: true,
      message: "Joined events fetched successfully.",
      events,
    });
  } catch (error) {
    console.error("Error fetching joined events:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const handleUnjoinEvent = async (req, res) => {
  try {
    const { eventId, userId } = req.body;

    if (!eventId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Event ID and User ID are required.",
      });
    }

    const event = await Events.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const initialLength = event.joinedParticipants.length;

    event.joinedParticipants = event.joinedParticipants.filter(
      (participant) => participant.user.toString() !== userId
    );

    if (event.joinedParticipants.length === initialLength) {
      return res.status(400).json({
        success: false,
        message: "You are not joined in this event.",
      });
    }

    await event.save();

    return res.status(200).json({
      success: true,
      message: "You have successfully unjoined the event.",
    });

  } catch (error) {
    console.error("Error unjoining event:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


export const handleDeleteEvent = async (req, res) => {
  try {
    const eventId = req.params.id;

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "Event ID is required.",
      });
    }

    const event = await Events.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    // Delete image from Cloudinary if exists
    if (event.image?.public_id) {
      await Cloudnary.uploader.destroy(event.image.public_id);
    }

    await Events.findByIdAndDelete(eventId);

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting event:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const handleEditEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    const { title, description, location, maxParticipants } = req.body;
    const file = req.files?.file;

    // Validate all required fields

    if (!title || !description || !location || !maxParticipants) {
      return res.status(400).json({
        success: false,
        message: "All fields (title, description, location, maxParticipants) are required.",
      });
    }

    const event = await Events.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    // Handle image replacement if a new file is uploaded
    if (file) {
      if (event.image?.public_id) {
        await Cloudnary.uploader.destroy(event.image.public_id);
      }

      const uploaded = await Cloudnary.uploader.upload(file.tempFilePath);

      event.image = {
        secure_url: uploaded.secure_url,
        public_id: uploaded.public_id,
      };
    }

    // Replace all fields
    event.title = title;
    event.description = description;
    event.location = location;
    event.maxParticipants = maxParticipants;

    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event updated successfully.",
      event,
    });

  } catch (error) {
    console.error("Error editing event:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};