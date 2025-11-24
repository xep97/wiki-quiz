import { NextResponse } from "next/server";
import { initSocket } from "../../../socket/socket";

export const GET = (req) => {
  const server = req?.socket?.server;

  if (!server.io) {
    console.log("Initializing Socket.IO...");
    server.io = initSocket(server);
  }

  return NextResponse.json({ msg: "WebSocket server running" });
};
