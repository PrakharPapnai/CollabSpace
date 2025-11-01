import { Server } from "socket.io"

let connections = {}
let messages = {}
let timeOnline = {}

// Helper functions
const storeTranscript = async (meetingCode, transcriptItem) => {
  console.log('Storing transcript:', meetingCode, transcriptItem);
};

const generateAISummary = async (meetingCode) => {
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return {
    summary: "The team discussed project milestones and assigned action items for the upcoming sprint. Key decisions were made regarding the authentication system and API integration.",
    actionItems: [
      { task: "Implement user authentication flow", assignedTo: "Alex Chen", deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), completed: false },
      { task: "Review design system components", assignedTo: "Sarah Johnson", deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), completed: false },
      { task: "Set up CI/CD pipeline", assignedTo: "Mark Wilson", deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), completed: false }
    ],
    sentiment: "positive",
    keyTopics: ["Authentication", "API Integration", "Design System"]
  };
};

export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        console.log("✅ User connected:", socket.id);

        socket.on("join-call", (path) => {
            console.log(`🔗 User ${socket.id} joining room: ${path}`);
            
            if (connections[path] === undefined) {
                connections[path] = []
            }
            connections[path].push(socket.id)
            timeOnline[socket.id] = new Date();

            // Notify all users in the room about new user
            for (let a = 0; a < connections[path].length; a++) {
                // console.log(socket)
                io.to(connections[path][a]).emit("user-joined", socket.id, connections[path])
            }

            // Send chat history to new user
            if (messages[path] !== undefined) {
                for (let a = 0; a < messages[path].length; ++a) {
                    io.to(socket.id).emit("chat-message", 
                        messages[path][a]['data'],
                        messages[path][a]['sender'], 
                        messages[path][a]['socket-id-sender']
                    )
                }
            }
        })

        socket.on("signal", (toId, message) => {
            console.log(`📡 Signaling from ${socket.id} to ${toId}:`, message.type);
            io.to(toId).emit("signal", socket.id, message);
        })

        socket.on("chat-message", (data, sender) => {
            const [matchingRoom, found] = Object.entries(connections)
                .reduce(([room, isFound], [roomKey, roomValue]) => {
                    if (!isFound && roomValue.includes(socket.id)) {
                        return [roomKey, true];
                    }
                    return [room, isFound];
                }, ['', false]);

            if (found === true) {
                if (messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = []
                }
                messages[matchingRoom].push({ 
                    'sender': sender, 
                    "data": data, 
                    "socket-id-sender": socket.id 
                })
                
                console.log("💬 Message in room", matchingRoom, ":", sender, data)
                
                connections[matchingRoom].forEach((elem) => {
                    io.to(elem).emit("chat-message", data, sender, socket.id)
                })
            }
        })

        // AI Transcription Events
        socket.on("start-transcription", (data) => {
            const { meetingCode } = data;
            
            const [matchingRoom, found] = Object.entries(connections)
                .reduce(([room, isFound], [roomKey, roomValue]) => {
                    if (!isFound && roomValue.includes(socket.id)) {
                        return [roomKey, true];
                    }
                    return [room, isFound];
                }, ['', false]);

            if (found) {
                console.log(`🎙️ Transcription started in room: ${matchingRoom}`);
                io.to(matchingRoom).emit("transcription-started", {
                    startedBy: socket.id,
                    timestamp: new Date()
                });
            }
        });

        socket.on("transcript-data", (data) => {
            const { meetingCode, speaker, text, sentiment } = data;
            
            const [matchingRoom, found] = Object.entries(connections)
                .reduce(([room, isFound], [roomKey, roomValue]) => {
                    if (!isFound && roomValue.includes(socket.id)) {
                        return [roomKey, true];
                    }
                    return [room, isFound];
                }, ['', false]);

            if (found) {
                const transcriptItem = {
                    speaker,
                    text,
                    sentiment: sentiment || 'neutral',
                    timestamp: new Date(),
                    socketId: socket.id
                };
                
                console.log(`📝 Transcript in ${matchingRoom}:`, text);
                io.to(matchingRoom).emit("new-transcript", transcriptItem);
                storeTranscript(meetingCode, transcriptItem);
            }
        });

        socket.on("generate-summary", async (data) => {
            const { meetingCode } = data;
            
            try {
                const summary = await generateAISummary(meetingCode);
                
                const [matchingRoom, found] = Object.entries(connections)
                    .reduce(([room, isFound], [roomKey, roomValue]) => {
                        if (!isFound && roomValue.includes(socket.id)) {
                            return [roomKey, true];
                        }
                        return [room, isFound];
                    }, ['', false]);

                if (found) {
                    console.log(`📊 Summary generated for room: ${matchingRoom}`);
                    io.to(matchingRoom).emit("summary-generated", summary);
                }
            } catch (error) {
                console.error('❌ Error generating summary:', error);
                socket.emit("summary-error", { error: "Failed to generate summary" });
            }
        });

        socket.on("disconnect", () => {
            console.log("❌ User disconnected:", socket.id);
            var diffTime = Math.abs(timeOnline[socket.id] - new Date())
            var key
            
            for (const [k, v] of JSON.parse(JSON.stringify(Object.entries(connections)))) {
                for (let a = 0; a < v.length; ++a) {
                    if (v[a] === socket.id) {
                        key = k
                        for (let a = 0; a < connections[key].length; ++a) {
                            io.to(connections[key][a]).emit('user-left', socket.id)
                        }
                        var index = connections[key].indexOf(socket.id)
                        connections[key].splice(index, 1)
                        if (connections[key].length === 0) {
                            delete connections[key]
                        }
                    }
                }
            }
        })
    })
    
    return io;
}