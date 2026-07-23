import { Router, Response } from "express";
import { Complaint } from "../models/Complaint";
import { User } from "../models/User";
import { sendEmail } from "../utils/sendEmail";
import { auth, AuthRequest } from "../middleware/auth";
import { allowRoles } from "../middleware/roles";

const router = Router();

/*
|--------------------------------------------------------------------------
| STUDENT: CREATE COMPLAINT
|--------------------------------------------------------------------------
*/
router.post("/", auth, allowRoles("student"), async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, department } = req.body;

const student = await User.findById(req.user!.id);

const complaint = await Complaint.create({
  title,
  description,
  category,
  department,
  student: req.user!.id,
  tutor: student?.tutor,
  status: "pending",
});

    res.json({
      message: "Complaint submitted successfully",
      complaint,
    });

  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| STUDENT: VIEW OWN COMPLAINTS
|--------------------------------------------------------------------------
*/
router.get("/mine", auth, allowRoles("student"), async (req: AuthRequest, res: Response) => {
  try {
    const complaints = await Complaint.find({ student: req.user!.id })
      .sort({ createdAt: -1 });

    res.json({ complaints });

  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| TUTOR: VIEW PENDING COMPLAINTS
|--------------------------------------------------------------------------
*/
router.get("/tutor", auth, allowRoles("tutor"), async (req: AuthRequest, res: Response) => {
  try {
    const complaints = await Complaint.find({
      tutor: req.user!.id,        // ✅ only their complaints
      status: "pending",
    })
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.json({ complaints });

  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| TUTOR: APPROVE / REJECT
|--------------------------------------------------------------------------
*/
router.patch("/:id/tutor-decision", auth, allowRoles("tutor"), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { decision } = req.body;

    const complaint = await Complaint.findById(id).populate("student");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    // ✅ APPROVE → goes to admin
    if (decision === "approved") {
      complaint.status = "open";
    }

    // ❌ REJECT → email student
    if (decision === "rejected") {
      complaint.status = "rejected";

      const student: any = complaint.student;

      if (student?.email) {
        await sendEmail(
          student.email,
          "Complaint Rejected",
          `Your complaint "${complaint.title}" has been rejected by the tutor.`
        );
      }
    }

    await complaint.save();

    res.json({
      message: `Complaint ${decision}`,
      complaint,
    });

  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| ADMIN: VIEW APPROVED COMPLAINTS ONLY
|--------------------------------------------------------------------------
*/
router.get("/", auth, allowRoles("admin", "dept_admin"), async (req: AuthRequest, res: Response) => {
  try {
    const filter: any = {
      status: { $in: ["open", "in_progress", "resolved"] },
    };

    // Dept admin → only their department
    if (req.user!.role === "dept_admin") {
      filter.department = req.user!.department;
    }

    const complaints = await Complaint.find(filter)
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.json({ complaints });

  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| ADMIN: UPDATE STATUS
|--------------------------------------------------------------------------
*/
router.patch("/:id/status", auth, allowRoles("admin", "dept_admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const complaint = await Complaint.findByIdAndUpdate(
      id,
      {
        status,
        adminNotes: adminNotes || "",
      },
      { new: true }
    );

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json({
      message: "Status updated successfully",
      complaint,
    });

  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;