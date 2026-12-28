import { initializeApp, cert, deleteApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";

const DATABASE_URL =
  "https://teamquizpowerfulcode-default-rtdb.firebaseio.com";

const PROJECT_ID = "teamquizpowerfulcode";

const EXPIRATION_MS = 24 * 60 * 60 * 1000;

// Seguridad: la limpieza se ejecuta primero en modo simulación.
const DRY_RUN = process.env.DRY_RUN !== "false";

async function main() {
  const credentials = process.env.FIREBASE_SERVICE_ACCOUNT;

  if (!credentials) {
    throw new Error("Falta el secreto FIREBASE_SERVICE_ACCOUNT.");
  }

  const serviceAccount = JSON.parse(credentials);

  if (serviceAccount.project_id !== PROJECT_ID) {
    throw new Error("Las credenciales pertenecen a otro proyecto.");
  }

  const app = initializeApp({
    credential: cert(serviceAccount),
    databaseURL: DATABASE_URL,
  });

  try {
    const db = getDatabase(app);
    const roomsRef = db.ref("rooms");
    const snapshot = await roomsRef.once("value");

    if (!snapshot.exists()) {
      console.log("No hay salas para revisar.");
      return;
    }

    let reviewed = 0;
    let expired = 0;
    let deleted = 0;
    let preserved = 0;

    const now = Date.now();

    const codes = [];

    snapshot.forEach((child) => {
      if (child.key) codes.push(child.key);
    });

    for (const code of codes) {
      reviewed++;

      const roomRef = roomsRef.child(code);

      // Volver a consultar la sala antes de decidir.
      const currentSnapshot = await roomRef.once("value");

      if (!currentSnapshot.exists()) {
        continue;
      }

      const room = currentSnapshot.val();

      const lastActivity = Number(
        room.lastHostActivity ?? room.createdAt
      );

      // No eliminar salas con fechas inválidas.
      if (!Number.isFinite(lastActivity) || lastActivity <= 0) {
        preserved++;
        console.log(`Sala ${code}: sin fecha válida. Conservada.`);
        continue;
      }

      const inactiveMs = now - lastActivity;

      if (inactiveMs < EXPIRATION_MS) {
        preserved++;
        continue;
      }

      expired++;

      if (DRY_RUN) {
        console.log(
          `[SIMULACIÓN] Sala ${code}: caducada hace ${Math.floor(
            inactiveMs / 3600000
          )} horas. No se elimina.`
        );
        continue;
      }

      // Transacción: comprobar de nuevo antes de eliminar.
      const result = await roomRef.transaction(
        (currentRoom) => {
          if (!currentRoom) return;

          const latestActivity = Number(
            currentRoom.lastHostActivity ?? currentRoom.createdAt
          );

          if (
            !Number.isFinite(latestActivity) ||
            latestActivity <= 0
          ) {
            return;
          }

          if (Date.now() - latestActivity < EXPIRATION_MS) {
            return;
          }

          // Eliminar únicamente si sigue caducada.
          return null;
        },
        undefined,
        false
      );

      if (result.committed) {
        deleted++;
        console.log(`Sala ${code}: eliminada.`);
      } else {
        preserved++;
        console.log(`Sala ${code}: recuperada o modificada. Conservada.`);
      }
    }

    console.log("\nResumen de limpieza");
    console.log(`Salas revisadas: ${reviewed}`);
    console.log(`Salas caducadas: ${expired}`);
    console.log(`Salas eliminadas: ${deleted}`);
    console.log(`Salas conservadas: ${preserved}`);
    console.log(`Modo simulación: ${DRY_RUN}`);
  } finally {
    await deleteApp(app);
  }
}

main().catch((error) => {
  console.error("Error durante la limpieza:", error);
  process.exitCode = 1;
});