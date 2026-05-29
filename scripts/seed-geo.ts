import { neon } from "@neondatabase/serverless";
import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "@/db/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const main = async () => {
  try {
    console.log("Seeding database with Geography Flags topic...");

    // Delete all existing data
    await Promise.all([
      db.delete(schema.userProgress),
      db.delete(schema.challenges),
      db.delete(schema.units),
      db.delete(schema.lessons),
      db.delete(schema.courses),
      db.delete(schema.challengeOptions),
      db.delete(schema.userSubscription),
    ]);

    // 1. Insert course (Geography)
    const courses = await db
      .insert(schema.courses)
      .values([{ title: "World Flags", imageSrc: "https://flagcdn.com/w160/un.png" }])
      .returning();

    const course = courses[0];

    // 2. Insert Unit (Unit 1: Basic Flags)
    const units = await db
      .insert(schema.units)
      .values([
        {
          courseId: course.id,
          title: "Unit 1: Basic Flags",
          description: `Identify flags of major global nations`,
          order: 1,
        }
      ])
      .returning();

    const unit = units[0];

    // 3. Insert Lesson (Lesson 1: Iconic Flags)
    const lessons = await db
      .insert(schema.lessons)
      .values([
        { unitId: unit.id, title: "Iconic Flags", order: 1 }
      ])
      .returning();

    const lesson = lessons[0];

    // 4. Insert Challenges for this lesson
    const challenges = await db
      .insert(schema.challenges)
      .values([
        {
          lessonId: lesson.id,
          type: "SELECT",
          question: 'Which one of these is the flag of Japan?',
          order: 1,
        },
        {
          lessonId: lesson.id,
          type: "SELECT",
          question: 'Which one of these is the flag of Canada?',
          order: 2,
        },
        {
          lessonId: lesson.id,
          type: "SELECT",
          question: 'Which one of these is the flag of Switzerland?',
          order: 3,
        },
        {
          lessonId: lesson.id,
          type: "ASSIST",
          question: 'Which country does this red maple leaf flag belong to?',
          order: 4,
        },
        {
          lessonId: lesson.id,
          type: "ASSIST",
          question: 'Which country has a square flag with a white cross?',
          order: 5,
        },
      ])
      .returning();

    // 5. Insert Challenge Options for each question
    for (const challenge of challenges) {
      // Question 1: Japan Flag Selection
      if (challenge.order === 1) {
        await db.insert(schema.challengeOptions).values([
          {
            challengeId: challenge.id,
            correct: true,
            text: "Japan",
            imageSrc: "https://flagcdn.com/w160/jp.png",
          },
          {
            challengeId: challenge.id,
            correct: false,
            text: "South Korea",
            imageSrc: "https://flagcdn.com/w160/kr.png",
          },
          {
            challengeId: challenge.id,
            correct: false,
            text: "Vietnam",
            imageSrc: "https://flagcdn.com/w160/vn.png",
          },
        ]);
      }

      // Question 2: Canada Flag Selection
      if (challenge.order === 2) {
        await db.insert(schema.challengeOptions).values([
          {
            challengeId: challenge.id,
            correct: false,
            text: "United States",
            imageSrc: "https://flagcdn.com/w160/us.png",
          },
          {
            challengeId: challenge.id,
            correct: true,
            text: "Canada",
            imageSrc: "https://flagcdn.com/w160/ca.png",
          },
          {
            challengeId: challenge.id,
            correct: false,
            text: "United Kingdom",
            imageSrc: "https://flagcdn.com/w160/gb.png",
          },
        ]);
      }

      // Question 3: Switzerland Flag Selection
      if (challenge.order === 3) {
        await db.insert(schema.challengeOptions).values([
          {
            challengeId: challenge.id,
            correct: false,
            text: "Austria",
            imageSrc: "https://flagcdn.com/w160/at.png",
          },
          {
            challengeId: challenge.id,
            correct: false,
            text: "Sweden",
            imageSrc: "https://flagcdn.com/w160/se.png",
          },
          {
            challengeId: challenge.id,
            correct: true,
            text: "Switzerland",
            imageSrc: "https://flagcdn.com/w160/ch.png",
          },
        ]);
      }

      // Question 4: Canada text selection (ASSIST)
      if (challenge.order === 4) {
        await db.insert(schema.challengeOptions).values([
          {
            challengeId: challenge.id,
            correct: true,
            text: "Canada",
          },
          {
            challengeId: challenge.id,
            correct: false,
            text: "Japan",
          },
          {
            challengeId: challenge.id,
            correct: false,
            text: "United Kingdom",
          },
        ]);
      }

      // Question 5: Switzerland text selection (ASSIST)
      if (challenge.order === 5) {
        await db.insert(schema.challengeOptions).values([
          {
            challengeId: challenge.id,
            correct: false,
            text: "Vietnam",
          },
          {
            challengeId: challenge.id,
            correct: true,
            text: "Switzerland",
          },
          {
            challengeId: challenge.id,
            correct: false,
            text: "Sweden",
          },
        ]);
      }
    }

    console.log("Geography database seeded successfully!");
  } catch (error) {
    console.error("Failed to seed geography database:", error);
    throw new Error("Failed to seed database");
  }
};

void main();
