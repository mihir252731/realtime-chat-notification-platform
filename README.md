# Real-Time Chat & Notification Platform

`realtime-chat-notification-platform`

A full-stack real-time communication platform inspired by Slack, Messenger, and support chat systems. The project demonstrates JWT authentication, one-to-one chat, WebSockets, Redis-backed presence, Kafka-driven notification processing, and MongoDB persistence.

## Tech Stack

- Backend: Node.js, TypeScript, Express, Socket.IO, MongoDB, Redis, Kafka, JWT
- Frontend: React, TypeScript, Vite, Axios, Socket.IO Client, Tailwind CSS
- Infra: Docker Compose, MongoDB, Redis, Kafka, Zookeeper

## Features

- User registration and login
- JWT authentication
- One-to-one chat conversations
- Real-time WebSocket messaging
- Online and offline presence tracking
- Unread message counts
- Typing indicators
- Push-style notifications
- Message history
- Redis session and presence tracking
- Kafka-based async notification processing

## Demo Seed Data

The backend seeds these users on first startup:

- `demo1 / password123`
- `demo2 / password123`
- `admin / password123`

It also seeds:

- conversation history between `demo1` and `demo2`
- support/admin conversation history between `demo1` and `admin`
- generated unread notifications for `demo1`

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users`
- `GET /api/conversations`
- `POST /api/conversations`
- `GET /api/messages/:conversationId`
- `POST /api/messages`
- `GET /api/notifications`
- `PUT /api/notifications/read`

## WebSocket Events

- `connection`
- `join_room`
- `send_message`
- `receive_message`
- `typing`
- `stop_typing`
- `user_online`
- `user_offline`
- `message_ack`

## Data Model

MongoDB collections:

- `users`
- `conversations`
- `messages`
- `notifications`

Redis usage:

- online user presence set
- active socket session tracking
- typing indicators with TTL
- unread notification count cache

Kafka usage:

- async notification delivery
- message activity events
- delivery status events

## Local Development

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

Copy these files if you want custom values:

- `backend/.env.example`
- `frontend/.env.example`

### 3. Start infrastructure and apps

```bash
docker compose up --build
```

Frontend:

- [http://localhost:4173](http://localhost:4173)

Backend health:

- [http://localhost:4000/api/health](http://localhost:4000/api/health)

### 4. Run automated stack verification

```bash
cd backend
npm run test:stack
```

This smoke test verifies:

- seeded demo login
- conversations and message history APIs
- Socket.IO room join and real-time message delivery
- typing and stop-typing events
- message acknowledgment flow
- Kafka-backed notification creation
- notification read updates

## Container Readiness

Docker Compose includes healthchecks for:

- MongoDB
- Redis
- Zookeeper
- Kafka
- Backend API
- Frontend app

The backend waits for healthy MongoDB, Redis, and Kafka dependencies before the frontend starts.

## Architecture Notes

- Express handles auth, users, conversations, messages, and notifications.
- Socket.IO manages live messaging, room joins, typing indicators, presence updates, and message acknowledgment events.
- Redis stores online presence, socket session membership, typing state, and unread notification counters.
- Kafka asynchronously consumes notification events and emits notification records for end users.
- MongoDB stores users, conversation history, message state, and notification state.

## Resume-Friendly Summary

**Real-Time Chat & Notification Platform | Node.js, TypeScript, React, WebSockets, MongoDB, Redis, Kafka**

- Built a real-time chat platform in Node.js/TypeScript with JWT authentication, instant messaging, online presence, and WebSocket notifications.
- Modeled MongoDB collections for users, conversations, messages, and notifications with Redis managing sessions and live presence tracking.
- Integrated Kafka for asynchronous notification delivery and message activity events to support event-driven communication.
- Resolved WebSocket race conditions using acknowledgment tracking and Redis presence state to improve message delivery reliability.
