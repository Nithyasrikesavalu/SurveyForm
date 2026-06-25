import SurveyTemplate from "../models/SurveyTemplate.js";
import SurveyField from "../models/SurveyField.js";
import Response from "../models/Response.js";
import User from "../models/User.js";

// Helper: safely convert answers to a plain JS object
const safeAnswersToObject = (answers) => {
  if (!answers) return {};
  try {
    // Use JSON round-trip to strip Mongoose internals
    return JSON.parse(JSON.stringify(answers));
  } catch {
    return {};
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const totalSurveys = await SurveyField.countDocuments();
    const activeSurveys = await SurveyTemplate.countDocuments({ isActive: true });
    const totalResponses = await Response.countDocuments();
    const registeredUsers = await User.countDocuments({ role: { $ne: 'admin' } });

    res.status(200).json({
      totalSurveys,
      activeSurveys,
      totalResponses,
      registeredUsers
    });
  } catch (error) {
    console.error("getDashboardStats error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select("-password").sort({ createdAt: -1 }).lean();
    const responses = await Response.find().lean();
    
    const formattedUsers = users.map(user => {
      const response = responses.find(r => r.user && r.user.toString() === user._id.toString());
      const answers = response ? safeAnswersToObject(response.answers) : {};
      
      return {
        ...user,
        location: answers.city || answers.location || answers.address || "-",
        submissionStatus: response ? "Completed" : "Pending"
      };
    });
    
    res.status(200).json(formattedUsers);
  } catch (error) {
    console.error("getUsers error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getReports = async (req, res) => {
  try {
    const responses = await Response.find()
      .populate("user", "name email")
      .sort({ submittedAt: -1 });
    
    const formattedResponses = responses.map(r => {
      const answersObj = safeAnswersToObject(r.answers);
      return {
        _id: r._id,
        userName: answersObj.name || r.user?.name || "Unknown",
        userEmail: answersObj.email || r.user?.email || "Unknown",
        submittedAt: r.submittedAt,
        ...answersObj
      };
    });
      
    res.status(200).json(formattedResponses);
  } catch (error) {
    console.error("getReports error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    // Trend Data (Last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentResponses = await Response.find({ submittedAt: { $gte: sevenDaysAgo } });
    
    // Group by day for the chart
    const trendMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      trendMap[dateStr] = 0;
    }
    
    recentResponses.forEach(r => {
      if (r.submittedAt) {
        const dateStr = r.submittedAt.toISOString().split("T")[0];
        if (trendMap[dateStr] !== undefined) {
          trendMap[dateStr]++;
        }
      }
    });
    
    const trendData = Object.keys(trendMap).map(date => ({
      name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      responses: trendMap[date]
    }));

    // Aggregate department/location/institution from dynamic answers
    const allResponses = await Response.find();
    
    const departmentCounts = {};
    const locationCounts = {};
    const institutionCounts = {};
    
    allResponses.forEach(r => {
      const answersObj = safeAnswersToObject(r.answers);
      for (const [key, val] of Object.entries(answersObj)) {
        if (!val || typeof val !== "string") continue;
        const lowerKey = key.toLowerCase();
        if (lowerKey.includes("department")) {
          departmentCounts[val] = (departmentCounts[val] || 0) + 1;
        }
        if (lowerKey.includes("location") || lowerKey.includes("city")) {
          locationCounts[val] = (locationCounts[val] || 0) + 1;
        }
        if (lowerKey.includes("institution") || lowerKey.includes("college")) {
          institutionCounts[val] = (institutionCounts[val] || 0) + 1;
        }
      }
    });

    res.status(200).json({
      trendData,
      departmentCounts,
      locationCounts,
      institutionCounts,
      completionData: [
        { name: 'Completed', value: allResponses.length },
        { name: 'Pending', value: 0 }
      ]
    });
  } catch (error) {
    console.error("getAnalytics error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedResponse = await Response.findByIdAndDelete(id);
    
    if (!deletedResponse) {
      return res.status(404).json({ message: "Report not found" });
    }
    
    res.status(200).json({ message: "Report deleted successfully" });
  } catch (error) {
    console.error("deleteReport error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
