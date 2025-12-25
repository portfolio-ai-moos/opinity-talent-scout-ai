import { CandidateProfile, Comment, TeamMember } from '../types';

export interface SharedPool {
  id: string;
  name: string;
  description: string;
  members: string[]; // user IDs
  candidates: string[]; // candidate IDs
  createdBy: string;
  createdAt: number;
  isPublic: boolean;
}

export interface CollaborationEvent {
  id: string;
  type: 'candidate_added' | 'candidate_updated' | 'comment_added' | 'pool_created' | 'pool_shared';
  candidateId?: string;
  poolId?: string;
  userId: string;
  timestamp: number;
  data: any;
}

export class CollaborationService {
  private static instance: CollaborationService;
  private pools: Map<string, SharedPool> = new Map();
  private events: CollaborationEvent[] = [];
  private currentUser: TeamMember | null = null;

  static getInstance(): CollaborationService {
    if (!CollaborationService.instance) {
      CollaborationService.instance = new CollaborationService();
    }
    return CollaborationService.instance;
  }

  setCurrentUser(user: TeamMember) {
    this.currentUser = user;
  }

  // Pool Management
  async createPool(name: string, description: string, isPublic: boolean = false): Promise<SharedPool> {
    if (!this.currentUser) throw new Error("No current user");

    const pool: SharedPool = {
      id: `pool-${Date.now()}`,
      name,
      description,
      members: [this.currentUser.id],
      candidates: [],
      createdBy: this.currentUser.id,
      createdAt: Date.now(),
      isPublic
    };

    this.pools.set(pool.id, pool);
    
    this.addEvent({
      id: `event-${Date.now()}`,
      type: 'pool_created',
      poolId: pool.id,
      userId: this.currentUser.id,
      timestamp: Date.now(),
      data: { poolName: name }
    });

    return pool;
  }

  async sharePool(poolId: string, userIds: string[]): Promise<void> {
    const pool = this.pools.get(poolId);
    if (!pool) throw new Error("Pool not found");
    if (pool.createdBy !== this.currentUser?.id) throw new Error("Only pool owner can share");

    pool.members = [...new Set([...pool.members, ...userIds])];
    this.pools.set(poolId, pool);

    userIds.forEach(userId => {
      this.addEvent({
        id: `event-${Date.now()}-${userId}`,
        type: 'pool_shared',
        poolId,
        userId: this.currentUser!.id,
        timestamp: Date.now(),
        data: { sharedWith: userId }
      });
    });
  }

  async addCandidateToPool(poolId: string, candidateId: string): Promise<void> {
    const pool = this.pools.get(poolId);
    if (!pool) throw new Error("Pool not found");
    if (!pool.members.includes(this.currentUser?.id || '')) throw new Error("Access denied");

    if (!pool.candidates.includes(candidateId)) {
      pool.candidates.push(candidateId);
      this.pools.set(poolId, pool);

      this.addEvent({
        id: `event-${Date.now()}`,
        type: 'candidate_added',
        poolId,
        candidateId,
        userId: this.currentUser!.id,
        timestamp: Date.now(),
        data: {}
      });
    }
  }

  async removeCandidateFromPool(poolId: string, candidateId: string): Promise<void> {
    const pool = this.pools.get(poolId);
    if (!pool) throw new Error("Pool not found");
    if (!pool.members.includes(this.currentUser?.id || '')) throw new Error("Access denied");

    pool.candidates = pool.candidates.filter(id => id !== candidateId);
    this.pools.set(poolId, pool);
  }

  // Comments
  async addComment(candidateId: string, content: string, parentCommentId?: string): Promise<Comment> {
    if (!this.currentUser) throw new Error("No current user");

    const comment: Comment = {
      id: `comment-${Date.now()}`,
      candidateId,
      userId: this.currentUser.id,
      content,
      timestamp: Date.now(),
      parentCommentId,
      resolved: false
    };

    this.addEvent({
      id: `event-${Date.now()}`,
      type: 'comment_added',
      candidateId,
      userId: this.currentUser.id,
      timestamp: Date.now(),
      data: { commentId: comment.id, parentCommentId }
    });

    return comment;
  }

  async resolveComment(commentId: string): Promise<void> {
    // In a real implementation, this would update the comment in storage
    this.addEvent({
      id: `event-${Date.now()}`,
      type: 'candidate_updated',
      userId: this.currentUser!.id,
      timestamp: Date.now(),
      data: { commentId, action: 'resolved' }
    });
  }

  // Queries
  getPools(): SharedPool[] {
    if (!this.currentUser) return [];
    
    return Array.from(this.pools.values()).filter(pool => 
      pool.isPublic || pool.members.includes(this.currentUser.id)
    );
  }

  getPool(poolId: string): SharedPool | undefined {
    const pool = this.pools.get(poolId);
    if (!pool) return undefined;
    
    // Check access
    if (!pool.isPublic && !pool.members.includes(this.currentUser?.id || '')) {
      return undefined;
    }
    
    return pool;
  }

  getPoolCandidates(poolId: string, allCandidates: CandidateProfile[]): CandidateProfile[] {
    const pool = this.getPool(poolId);
    if (!pool) return [];

    return allCandidates.filter(candidate => pool.candidates.includes(candidate.id));
  }

  getRecentEvents(limit: number = 50): CollaborationEvent[] {
    return this.events
      .filter(event => {
        const pool = event.poolId ? this.pools.get(event.poolId) : null;
        return !pool || pool.isPublic || pool.members.includes(this.currentUser?.id || '');
      })
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  // Private methods
  private addEvent(event: CollaborationEvent) {
    this.events.push(event);
    
    // Keep only last 1000 events
    if (this.events.length > 1000) {
      this.events = this.events.slice(-1000);
    }
  }

  // Real-time simulation (in production, this would use WebSockets)
  subscribeToEvents(callback: (event: CollaborationEvent) => void): () => void {
    const interval = setInterval(() => {
      const latestEvent = this.events[this.events.length - 1];
      if (latestEvent) {
        callback(latestEvent);
      }
    }, 5000);

    return () => clearInterval(interval);
  }
}
