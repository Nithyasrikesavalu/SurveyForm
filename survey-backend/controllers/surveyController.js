import Response from "../models/Response.js";
import SurveyField from "../models/SurveyField.js";
import SurveyTemplate from "../models/SurveyTemplate.js";
import Notification from "../models/Notification.js";
import SurveyDraft from "../models/SurveyDraft.js";

// Safely convert any answers value to a plain JS object
const toPlainObject = (answers) => {
  if (!answers) return {};
  if (answers instanceof Map) return Object.fromEntries(answers);
  if (typeof answers.toObject === "function") return answers.toObject();
  if (typeof answers === "object") return { ...answers };
  return {};
};

// Ensure a default template exists
const getDefaultTemplate = async () => {
  let template = await SurveyTemplate.findOne({ isActive: true });
  if (!template) {
    template = await SurveyTemplate.create({ title: "Talent Profile", description: "Default Survey Template" });
  }
  return template;
};

export const getTemplate = async (req, res) => {
  try {
    const template = await getDefaultTemplate();
    let fields = await SurveyField.find({ templateId: template._id }).sort({ order: 1 });
    
    // Seed default fields if empty
    if (fields.length === 0) {
      await SurveyField.deleteMany({ templateId: template._id });
      const tid = template._id;
      const defaultFields = [
        // STEP 1: PERSONAL INFORMATION
        { templateId: tid, name: "name", label: "Full Name", type: "text", required: true, section: "Personal Information", order: 1 },
        { templateId: tid, name: "email", label: "Email Address", type: "email", required: true, section: "Personal Information", order: 2 },
        { templateId: tid, name: "phone", label: "Mobile Number", type: "tel", required: true, section: "Personal Information", order: 3 },
        { templateId: tid, name: "gender", label: "Gender", type: "radio", options: ["Male", "Female", "Other"], required: true, section: "Personal Information", order: 4 },
        { templateId: tid, name: "dob", label: "Date of Birth", type: "date", required: true, section: "Personal Information", order: 5 },
        { templateId: tid, name: "aadhaar", label: "Aadhaar Number", type: "text", required: false, section: "Personal Information", order: 6 },
        { templateId: tid, name: "address", label: "Address", type: "textarea", required: true, section: "Personal Information", order: 7 },
        { templateId: tid, name: "city", label: "City", type: "text", required: true, section: "Personal Information", order: 8 },
        { templateId: tid, name: "district", label: "District", type: "text", required: true, section: "Personal Information", order: 9 },
        { templateId: tid, name: "state", label: "State", type: "text", required: true, section: "Personal Information", order: 10 },
        { templateId: tid, name: "country", label: "Country", type: "text", required: true, section: "Personal Information", order: 11 },
        { templateId: tid, name: "pincode", label: "Pincode", type: "text", required: true, section: "Personal Information", order: 12 },

        // STEP 2: ACADEMIC INFORMATION
        { templateId: tid, name: "college", label: "College Name", type: "text", required: true, section: "Academic Information", order: 13 },
        { templateId: tid, name: "college_location", label: "College Location", type: "text", required: false, section: "Academic Information", order: 14 },
        { templateId: tid, name: "university", label: "University Name", type: "text", required: false, section: "Academic Information", order: 15 },
        { templateId: tid, name: "degree", label: "Degree Name", type: "text", required: true, section: "Academic Information", order: 16 },
        { templateId: tid, name: "department", label: "Department", type: "text", required: true, section: "Academic Information", order: 17 },
        { templateId: tid, name: "specialization", label: "Specialization", type: "text", required: false, section: "Academic Information", order: 18 },
        { templateId: tid, name: "register_number", label: "Register Number", type: "text", required: true, section: "Academic Information", order: 19 },
        { templateId: tid, name: "roll_number", label: "Roll Number", type: "text", required: false, section: "Academic Information", order: 20 },
        { templateId: tid, name: "admission_year", label: "Admission Year", type: "text", required: false, section: "Academic Information", order: 21 },
        { templateId: tid, name: "passed_out_year", label: "Passed Out Year", type: "text", required: true, section: "Academic Information", order: 22 },
        { templateId: tid, name: "current_semester", label: "Current Semester", type: "text", required: false, section: "Academic Information", order: 23 },
        { templateId: tid, name: "cgpa", label: "CGPA", type: "text", required: false, section: "Academic Information", order: 24 },
        { templateId: tid, name: "percentage", label: "Percentage", type: "text", required: false, section: "Academic Information", order: 25 },

        // STEP 3: PLACEMENT INFORMATION
        { templateId: tid, name: "placement_status", label: "Are you placed?", type: "radio", options: ["Yes", "No"], required: true, section: "Placement Information", order: 26 },
        { templateId: tid, name: "company_name", label: "Company Name", type: "text", required: false, section: "Placement Information", conditionalOn: "placement_status", conditionalValue: "Yes", order: 27 },
        { templateId: tid, name: "job_role", label: "Job Role", type: "text", required: false, section: "Placement Information", conditionalOn: "placement_status", conditionalValue: "Yes", order: 28 },
        { templateId: tid, name: "package_offered", label: "Package Offered", type: "text", required: false, section: "Placement Information", conditionalOn: "placement_status", conditionalValue: "Yes", order: 29 },
        { templateId: tid, name: "joining_date", label: "Joining Date", type: "date", required: false, section: "Placement Information", conditionalOn: "placement_status", conditionalValue: "Yes", order: 30 },
        { templateId: tid, name: "work_location", label: "Work Location", type: "text", required: false, section: "Placement Information", conditionalOn: "placement_status", conditionalValue: "Yes", order: 31 },
        { templateId: tid, name: "looking_for", label: "Looking for", type: "select", options: ["Placement", "Higher Studies", "Entrepreneurship", "Government Exams", "Other"], required: false, section: "Placement Information", conditionalOn: "placement_status", conditionalValue: "No", order: 32 },
        { templateId: tid, name: "interviews_attended", label: "Number of Interviews Attended", type: "text", required: false, section: "Placement Information", order: 33 },
        { templateId: tid, name: "training_attended", label: "Placement Training Attended", type: "radio", options: ["Yes", "No"], required: false, section: "Placement Information", order: 34 },

        // STEP 4: SKILLS INFORMATION
        { templateId: tid, name: "programming_languages", label: "Programming Languages", type: "text", required: false, section: "Skills Information", order: 35 },
        { templateId: tid, name: "technical_skills", label: "Technical Skills", type: "text", required: false, section: "Skills Information", order: 36 },
        { templateId: tid, name: "soft_skills", label: "Soft Skills", type: "text", required: false, section: "Skills Information", order: 37 },
        { templateId: tid, name: "internship_experience", label: "Internship Experience", type: "radio", options: ["Yes", "No"], required: false, section: "Skills Information", order: 38 },
        { templateId: tid, name: "internship_company", label: "Internship Company Name", type: "text", required: false, section: "Skills Information", conditionalOn: "internship_experience", conditionalValue: "Yes", order: 39 },
        { templateId: tid, name: "projects_completed", label: "Number of Projects Completed", type: "text", required: false, section: "Skills Information", order: 40 },
        { templateId: tid, name: "major_project", label: "Major Project Title", type: "text", required: false, section: "Skills Information", order: 41 },
        { templateId: tid, name: "certifications", label: "Certifications", type: "text", required: false, section: "Skills Information", order: 42 },
        { templateId: tid, name: "linkedin", label: "LinkedIn Profile URL", type: "text", required: false, section: "Skills Information", order: 43 },
        { templateId: tid, name: "github", label: "GitHub Profile URL", type: "text", required: false, section: "Skills Information", order: 44 },
        { templateId: tid, name: "portfolio", label: "Portfolio Website URL", type: "text", required: false, section: "Skills Information", order: 45 },

        // STEP 5: FEEDBACK SECTION
        { templateId: tid, name: "faculty_support", label: "Faculty Support (1-5)", type: "rating", required: false, section: "Feedback Section", order: 46 },
        { templateId: tid, name: "placement_support_rating", label: "Placement Support (1-5)", type: "rating", required: false, section: "Feedback Section", order: 47 },
        { templateId: tid, name: "infrastructure", label: "Infrastructure (1-5)", type: "rating", required: false, section: "Feedback Section", order: 48 },
        { templateId: tid, name: "lab_facilities", label: "Lab Facilities (1-5)", type: "rating", required: false, section: "Feedback Section", order: 49 },
        { templateId: tid, name: "training_programs", label: "Training Programs (1-5)", type: "rating", required: false, section: "Feedback Section", order: 50 },
        { templateId: tid, name: "like_most", label: "What did you like most about your institution?", type: "textarea", required: false, section: "Feedback Section", order: 51 },
        { templateId: tid, name: "suggestions", label: "Suggestions for improvement", type: "textarea", required: false, section: "Feedback Section", order: 52 },
        { templateId: tid, name: "career_goals", label: "Career Goals", type: "textarea", required: false, section: "Feedback Section", order: 53 },
        { templateId: tid, name: "additional_comments", label: "Additional Comments", type: "textarea", required: false, section: "Feedback Section", order: 54 },
      ];
      await SurveyField.insertMany(defaultFields);
      fields = await SurveyField.find({ templateId: template._id }).sort({ order: 1 });
    }
    
    res.status(200).json({ template, fields });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const createField = async (req, res) => {
  try {
    const template = await getDefaultTemplate();
    const newField = new SurveyField({ ...req.body, templateId: template._id });
    await newField.save();
    res.status(201).json({ message: "Field created successfully", field: newField });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateField = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedField = await SurveyField.findByIdAndUpdate(id, req.body, { new: true });
    res.status(200).json({ message: "Field updated successfully", field: updatedField });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteField = async (req, res) => {
  try {
    const { id } = req.params;
    await SurveyField.findByIdAndDelete(id);
    res.status(200).json({ message: "Field deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const submitSurvey = async (req, res) => {
  try {
    // Check if response already exists for this user
    const existingSurvey = await Response.findOne({ user: req.user.id });
    if (existingSurvey) {
      return res.status(400).json({ message: "Survey response already exists. Please use the update endpoint." });
    }

    // Store as plain object
    const answersObj = { ...req.body };

    const newResponse = new Response({
      user: req.user.id,
      answers: answersObj
    });
    await newResponse.save();

    const studentName = answersObj.name || req.user.name || "A student";
    await Notification.create({
      title: "New Survey Submission",
      message: `${studentName} has submitted a new talent profile.`
    });

    // Emit socket.io event
    const io = req.app.get("io");
    if (io) {
      io.emit("new_response", { message: "New survey submitted", name: studentName });
    }

    res.status(201).json({ message: "Survey submitted successfully" });
  } catch (err) {
    console.error("Submit Survey Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

export const updateSurveyResponse = async (req, res) => {
  try {
    const { id } = req.params;
    const answersObj = { ...req.body };

    const updatedResponse = await Response.findByIdAndUpdate(
      id,
      { answers: answersObj, submittedAt: Date.now() },
      { new: true }
    );

    if (!updatedResponse) {
      return res.status(404).json({ message: "Survey response not found" });
    }

    const studentName = answersObj.name || req.user.name || "A student";
    await Notification.create({
      title: "Survey Updated",
      message: `${studentName} has updated their talent profile.`
    });

    const io = req.app.get("io");
    if (io) {
      io.emit("new_response", { message: "Survey updated", name: studentName });
    }

    res.status(200).json({ message: "Survey updated successfully", response: updatedResponse });
  } catch (err) {
    console.error("Update Survey Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

export const getDraft = async (req, res) => {
  try {
    const draft = await SurveyDraft.findOne({ user: req.user.id }).lean();
    if (draft && draft.answers) {
      const plainAnswers = toPlainObject(draft.answers);
      res.status(200).json({ draft: { ...draft, answers: plainAnswers } });
    } else {
      res.status(200).json({ draft: { answers: {} } });
    }
  } catch (err) {
    console.error("Get Draft Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const saveDraft = async (req, res) => {
  try {
    const answersObj = { ...req.body };
    await SurveyDraft.findOneAndUpdate(
      { user: req.user.id },
      { answers: answersObj, updatedAt: Date.now() },
      { upsert: true, new: true }
    );
    res.status(200).json({ message: "Draft saved successfully" });
  } catch (err) {
    console.error("Save Draft Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMySubmission = async (req, res) => {
  try {
    const response = await Response.findOne({ user: req.user.id }).lean();
    if (response && response.answers) {
      const plainAnswers = toPlainObject(response.answers);
      res.status(200).json({ response: { ...response, answers: plainAnswers } });
    } else {
      res.status(200).json({ response: null });
    }
  } catch (err) {
    console.error("Get My Submission Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
