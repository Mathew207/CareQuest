import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import { encrypt, decrypt } from "./src/lib/server-crypto";
import firebaseConfig from "./firebase-applet-config.json";

// Initialize Firebase Admin
const adminApp = admin.initializeApp({
  projectId: firebaseConfig.projectId,
});

// Access specific database if provided
const fdb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Middleware for Auth using Firebase ID Tokens
  const authenticate = async (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token provided" });
    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      req.user = decodedToken;
      
      // Fetch user profile from Firestore to get the role
      const userDoc = await fdb.collection("users").doc(decodedToken.uid).get();
      if (!userDoc.exists) return res.status(401).json({ error: "User profile not found" });
      req.userProfile = userDoc.data();
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // --- Auth & Profile ---
  app.get("/api/auth/profile/me", authenticate, async (req: any, res) => {
    res.json(req.userProfile);
  });

  app.post("/api/auth/profile", async (req, res) => {
    const { uid, email, name, role } = req.body;
    try {
      await fdb.collection("users").doc(uid).set({
        email,
        name,
        role,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // --- Health Record APIs ---
  app.get("/api/health-records/:patientId", authenticate, async (req: any, res) => {
    const { patientId } = req.params;
    
    // Authorization check: User can see their own, or doctors/nurses can see any
    if (req.user.uid !== patientId && !['doctor', 'nurse'].includes(req.userProfile.role)) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const doc = await fdb.collection("healthRecords").doc(patientId).get();
    if (!doc.exists) return res.status(404).json({ error: "Record not found" });
    
    const record = doc.data();
    const decryptedData = decrypt(record!.encryptedData);
    res.json({ ...record, id: doc.id, data: JSON.parse(decryptedData) });
  });

  app.post("/api/health-records", authenticate, async (req: any, res) => {
    const { patientId, data, isClearedForTravel, medicalMilestone } = req.body;
    if (req.userProfile.role !== 'doctor') return res.status(403).json({ error: "Only doctors can update records" });
    
    const encryptedData = encrypt(JSON.stringify(data));
    
    await fdb.collection("healthRecords").doc(patientId).set({
      patientId,
      doctorId: req.user.uid,
      encryptedData,
      isClearedForTravel,
      medicalMilestone,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    res.json({ success: true });
  });

  // --- Vitals APIs ---
  app.get("/api/vitals/:patientId", authenticate, async (req, res) => {
    const snapshot = await fdb.collection("healthRecords").doc(req.params.patientId)
      .collection("vitals").orderBy("timestamp", "asc").get();
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(items);
  });

  app.post("/api/vitals", authenticate, async (req: any, res) => {
    if (req.userProfile.role !== 'nurse') return res.status(403).json({ error: "Only nurses can log vitals" });
    const { patientId, ...vitalsData } = req.body;
    
    const ref = await fdb.collection("healthRecords").doc(patientId).collection("vitals").add({
      ...vitalsData,
      nurseId: req.user.uid,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    res.json({ id: ref.id });
  });

  // --- Travel APIs ---
  app.get("/api/travel/activities", async (req, res) => {
    const snapshot = await fdb.collection("travelActivities").get();
    
    // Seed initial activities if none exist
    if (snapshot.empty) {
      const initial = [
        { name: "Houseboat Stay", description: "Alleppey Backwaters serenity.", requiredMilestone: 2, category: "Leisure", priceRange: "$$", imageUrl: "https://images.unsplash.com/photo-1593693397690-362ae966b948?auto=format&fit=crop&q=80&w=800" },
        { name: "Munnar Tea Tour", description: "Cool mountain air therapy.", requiredMilestone: 2, category: "Wellness", priceRange: "$$$", imageUrl: "https://images.unsplash.com/photo-1544735017-646ca17afec8?auto=format&fit=crop&q=80&w=800" },
        { name: "Ayurvedic Spa", description: "Ancient healing oils.", requiredMilestone: 1, category: "Wellness", priceRange: "$", imageUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=800" },
        { name: "Spice Plantation Walk", description: "Aromatic recovery trail.", requiredMilestone: 1, category: "Leisure", priceRange: "$", imageUrl: "https://images.unsplash.com/photo-1590050752117-23a9d7cdbd0f?auto=format&fit=crop&q=80&w=800" },
        { name: "Highland Yoga", description: "Sunrise mindfulness in Munnar.", requiredMilestone: 3, category: "Wellness", priceRange: "$$", imageUrl: "https://images.unsplash.com/photo-1533614767277-33e08f5d0269?auto=format&fit=crop&q=80&w=800" },
      ];
      for (const act of initial) {
        await fdb.collection("travelActivities").add(act);
      }
      const newSnap = await fdb.collection("travelActivities").get();
      return res.json(newSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }

    // Ensure existing activities have images (migration)
    const activities = snapshot.docs.map(doc => {
      const data = doc.data();
      if (!data.imageUrl) {
        // Simple fallback mapping
        const fallbacks: Record<string, string> = {
          "Wellness": "https://images.unsplash.com/photo-1544735017-646ca17afec8?auto=format&fit=crop&q=80&w=800",
          "Leisure": "https://images.unsplash.com/photo-1593693397690-362ae966b948?auto=format&fit=crop&q=80&w=800",
          "Culture": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&q=80&w=800"
        };
        const imageUrl = fallbacks[data.category] || fallbacks["Leisure"];
        fdb.collection("travelActivities").doc(doc.id).update({ imageUrl });
        return { id: doc.id, ...data, imageUrl };
      }
      return { id: doc.id, ...data };
    });

    res.json(activities);
  });

  app.get("/api/itinerary/:patientId", authenticate, async (req: any, res) => {
    const { patientId } = req.params;
    if (req.user.uid !== patientId && !['doctor', 'nurse'].includes(req.userProfile.role)) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const doc = await fdb.collection("itineraries").doc(patientId).get();
    if (!doc.exists) return res.json({ patientId, activityIds: [] });
    res.json(doc.data());
  });

  app.post("/api/itinerary", authenticate, async (req: any, res) => {
    const { activityIds } = req.body;
    const patientId = req.user.uid; // Patients update their own itinerary
    
    await fdb.collection("itineraries").doc(patientId).set({
      patientId,
      activityIds,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ success: true });
  });

  // --- Consultation Feedback ---
  app.post("/api/consultation/feedback", authenticate, async (req: any, res) => {
    const { doctorId, rating, comment } = req.body;
    const patientId = req.user.uid;
    
    try {
      const ref = await fdb.collection("consultationFeedback").add({
        patientId,
        doctorId,
        rating,
        comment: comment || "",
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });
      res.json({ success: true, id: ref.id });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // --- Demo Seeding API ---
  app.post("/api/demo/seed", authenticate, async (req: any, res) => {
    const { patientId } = req.body;
    
    // 1. Seed Health Record
    const demoHealthData = {
      doctorNotes: "Patient is recovering exceptionally well. The surgical site is clean. Recommended starting gentle walks in the tea gardens next week.",
      diagnosis: "Post-op Stage 2 Recovery (Post-Arthroplasty)",
      recoveryPlan: "Ayurvedic diet + Light Physiotherapy"
    };
    
    await fdb.collection("healthRecords").doc(patientId).set({
      patientId,
      doctorId: "demo-doctor-id",
      encryptedData: encrypt(JSON.stringify(demoHealthData)),
      isClearedForTravel: true,
      medicalMilestone: 2,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 2. Seed Vitals
    const vitalsRef = fdb.collection("healthRecords").doc(patientId).collection("vitals");
    const now = Date.now();
    const sampleVitals = [
      { pulse: 72, oxygenLevel: 98, bloodPressure: "120/80", temperature: "98.6", timestamp: new Date(now - 86400000 * 3) },
      { pulse: 75, oxygenLevel: 97, bloodPressure: "122/82", temperature: "98.4", timestamp: new Date(now - 86400000 * 2) },
      { pulse: 70, oxygenLevel: 99, bloodPressure: "118/78", temperature: "98.7", timestamp: new Date(now - 86400000 * 1) },
      { pulse: 68, oxygenLevel: 99, bloodPressure: "115/75", temperature: "98.6", timestamp: new Date(now) },
    ];

    for (const v of sampleVitals) {
      await vitalsRef.add({ ...v, nurseId: "demo-nurse-id" });
    }

    res.json({ success: true });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
