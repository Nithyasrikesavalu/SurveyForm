import Response from "../models/Response.js";

//post
export const submitSurvey = async (req, res) => {
  try {
    const newResponse = new Response(req.body);
    await newResponse.save();
    res.status(201).json({ message: "Survey submitted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
//get
export const getAllResponses = async (req, res) => {
  try {
    const responses = await Response.find().sort({ submittedAt: -1 });
    res.status(200).json(responses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
