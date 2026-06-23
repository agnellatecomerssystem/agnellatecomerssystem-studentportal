import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export const fetchFineByRollNo = async (rollNo) => {
  try {
    // Get the "late-data" document
    const lateDataRef = doc(db, "late-comers", "late-data");
    const docSnap = await getDoc(lateDataRef);

    if (!docSnap.exists()) {
      console.log("📄 No late-data document found");
      return { amountToPay: 0, message: "No late records available" };
    }

    const lateData = docSnap.data();
    console.log("✅ late-data found:", Object.keys(lateData));

    // Check if rollNo exists as a FIELD in late-data document
    if (!lateData[rollNo]) {
      console.log("📄 No record for rollNo:", rollNo);
      return { amountToPay: 0, message: "No late record found" };
    }

    const studentData = lateData[rollNo];
    console.log(`✅ Student ${rollNo} data:`, studentData);

    // Fine logic
    if (
      !studentData.count ||
      studentData.count <= 3 ||
      !studentData.uf ||
      studentData.uf <= 0
    ) {
      return {
        amountToPay: 0,
        message: "No pending fine this month",
        count: studentData.count || 0,
      };
    }

    return {
      amountToPay: Number(studentData.uf),
      count: studentData.count,
      monthYear: `${new Date().getMonth() + 1} ${new Date().getFullYear()}`,
      rollNo,
    };
  } catch (error) {
    console.error("❌ Firestore error:", error);
    throw new Error("Failed to fetch fine data");
  }
};
