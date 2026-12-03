import { io } from "socket.io-client";

const API_URL = 'http://10.31.120.101:5000';

export const socket = io(API_URL, {
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  autoConnect: false,
});