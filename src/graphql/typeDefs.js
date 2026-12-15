export const typeDefs = `#graphql
  scalar DateTime

  enum Gender {
    male
    female
    other
  }

  enum Role {
    user
    admin
  }

  enum ConnectionStatus {
    ignored
    interested
    accepted
    rejected
  }

  enum SendRequestStatus {
    interested
    ignored
  }

  enum ReviewRequestStatus {
    accepted
    rejected
  }

  type User {
    _id: ID!
    firstName: String!
    lastName: String!
    emailId: String
    age: Int
    gender: Gender
    role: Role
    photoUrl: String
    skills: [String!]
    about: String
    createdAt: DateTime
    updatedAt: DateTime
  }

  type UserSummary {
    _id: ID!
    firstName: String!
    lastName: String!
    photoUrl: String
  }

  type AuthPayload {
    message: String!
    token: String!
    user: User!
  }

  type MessageResponse {
    message: String!
  }

  type UserPayload {
    message: String!
    data: User!
  }

  type ConnectionRequest {
    _id: ID!
    fromUserId: User!
    toUserId: User!
    status: ConnectionStatus!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type ConnectionRequestPayload {
    message: String!
    data: ConnectionRequest!
  }

  type RequestsReceivedPayload {
    message: String!
    data: [ConnectionRequest!]!
  }

  type UsersListPayload {
    data: [User!]!
  }

  type ChatMessage {
    _id: ID!
    senderId: UserSummary!
    message: String!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type Chat {
    _id: ID!
    participants: [ID!]!
    messages: [ChatMessage!]!
  }

  type ChatPayload {
    success: Boolean!
    data: Chat!
  }

  type SendMessagePayload {
    success: Boolean!
    data: ChatMessage!
  }

  type ChatbotReply {
    reply: String!
  }

  type ChatbotHistoryItem {
    id: ID!
    text: String!
    isBot: Boolean!
    timestamp: DateTime
  }

  type ChatbotHistoryPayload {
    history: [ChatbotHistoryItem!]!
  }

  type CategoryScores {
    impact: Int!
    technical_depth: Int!
    project_quality: Int!
    experience_strength: Int!
    ats_optimization: Int!
    clarity_and_structure: Int!
  }

  type GapsIdentified {
    technical_gaps: [String!]!
    experience_gaps: [String!]!
    market_gaps: [String!]!
  }

  type ResumeAnalysis {
    overall_score: Int!
    category_scores: CategoryScores!
    summary: String!
    strengths: [String!]!
    weaknesses: [String!]!
    improvements: [String!]!
    gaps_identified: GapsIdentified!
    action_plan: [String!]!
    ats_feedback: [String!]!
    final_verdict: String!
  }

  type ResumeAnalysisPayload {
    success: Boolean!
    analysis: ResumeAnalysis!
  }

  input SignUpInput {
    firstName: String!
    lastName: String!
    emailId: String!
    password: String!
  }

  input EditProfileInput {
    firstName: String
    lastName: String
    age: Int
    gender: Gender
    role: Role
    photoUrl: String
    skills: [String!]
    about: String
  }

  type Query {
    # Profile
    profile: User!
    profileDetails: User!

    # User discovery & connections
    requestsReceived: RequestsReceivedPayload!
    connections: UsersListPayload!
    feed(page: Int = 1, limit: Int = 10): UsersListPayload!

    # Chat
    getChat(targetUserId: ID!): ChatPayload!

    # AI Chatbot
    chatbotHistory: ChatbotHistoryPayload!
  }

  type Mutation {
    # Auth
    signUp(input: SignUpInput!): AuthPayload!
    login(emailId: String!, password: String!): AuthPayload!
    logout: MessageResponse!
    changePassword(oldPassword: String!, newPassword: String!): UserPayload!

    # Profile
    editProfile(input: EditProfileInput!): UserPayload!

    # Connection Requests
    sendConnectionRequest(status: SendRequestStatus!, toUserId: ID!): ConnectionRequestPayload!
    reviewConnectionRequest(status: ReviewRequestStatus!, requestId: ID!): ConnectionRequestPayload!

    # Chat
    sendMessage(targetUserId: ID!, textMessage: String!): SendMessagePayload!

    # AI Chatbot
    askChatbot(message: String!): ChatbotReply!

    # AI Resume Analyzer (Base64 PDF)
    analyzeResume(fileBase64: String!, fileName: String): ResumeAnalysisPayload!
  }
`;
