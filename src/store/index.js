import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

// 模拟数据
const mockData = {
  users: [
    { id: 1, username: 'admin', password: '123456', name: '管理员' }
  ],
  competitions: [
    {
      id: 1,
      name: '2025英超联赛',
      type: '联赛',
      startDate: '2025-08-12',
      endDate: '2026-05-19',
      status: '进行中',
      rules: '双循环赛制，胜3分平1分负0分'
    },
    {
      id: 2,
      name: '2025足总杯',
      type: '杯赛',
      startDate: '2025-11-04',
      endDate: '2026-05-25',
      status: '未开始',
      rules: '淘汰赛制'
    }
  ],
  teams: [
    {
      id: 1,
      name: '曼联',
      logo: 'https://img1.baidu.com/it/u=3525724507,1828965730&fm=253&fmt=auto&app=138&f=PNG?w=500&h=500',
      coach: '滕哈格',
      stadium: '老特拉福德',
      players: ['拉什福德', 'B费', '卡塞米罗']
    },
    {
      id: 2,
      name: '曼城',
      logo: 'https://img1.baidu.com/it/u=3038710289,3179205952&fm=253&fmt=auto&app=120&f=PNG?w=800&h=800',
      coach: '瓜迪奥拉',
      stadium: '伊蒂哈德',
      players: ['哈兰德', '德布劳内', '罗德里']
    }
  ],
  schedules: [
    {
      id: 1,
      competitionId: 1,
      round: '第1轮',
      homeTeamId: 1,
      awayTeamId: 2,
      date: '2025-08-12',
      time: '20:00',
      venue: '老特拉福德',
      status: '已结束'
    }
  ],
  matches: [
    {
      id: 1,
      scheduleId: 1,
      homeScore: 2,
      awayScore: 1,
      goals: [
        { player: '拉什福德', team: 'home', minute: '23' },
        { player: '哈兰德', team: 'away', minute: '45' },
        { player: 'B费', team: 'home', minute: '78' }
      ],
      cards: [
        { player: '罗德里', team: 'away', type: 'yellow', minute: '65' }
      ],
      stats: {
        homeShots: 15,
        awayShots: 12,
        homePossession: 58,
        awayPossession: 42
      }
    }
  ]
}

export default new Vuex.Store({
  state: {
    user: null,
    competitions: mockData.competitions,
    teams: mockData.teams,
    schedules: mockData.schedules,
    matches: mockData.matches,
    rankings: [],
    statistics: []
  },
  mutations: {
    SET_USER(state, user) {
      state.user = user
    },
    ADD_COMPETITION(state, competition) {
      competition.id = state.competitions.length + 1
      state.competitions.push(competition)
    },
    UPDATE_COMPETITION(state, { id, data }) {
      const index = state.competitions.findIndex(c => c.id === id)
      if (index !== -1) {
        state.competitions[index] = { ...state.competitions[index], ...data }
      }
    },
    DELETE_COMPETITION(state, id) {
      state.competitions = state.competitions.filter(c => c.id !== id)
    },
    // 球队管理的mutations
    ADD_TEAM(state, team) {
      team.id = state.teams.length + 1
      state.teams.push(team)
    },
    UPDATE_TEAM(state, { id, data }) {
      const index = state.teams.findIndex(t => t.id === id)
      if (index !== -1) {
        state.teams[index] = { ...state.teams[index], ...data }
      }
    },
    DELETE_TEAM(state, id) {
      state.teams = state.teams.filter(t => t.id !== id)
    },
    // 赛程管理的mutations
    ADD_SCHEDULE(state, schedule) {
      schedule.id = state.schedules.length + 1
      state.schedules.push(schedule)
    },
    // 比赛记录的mutations
    ADD_MATCH(state, match) {
      match.id = state.matches.length + 1
      state.matches.push(match)
    }
  },
  actions: {
    login({ commit }, credentials) {
      return new Promise((resolve, reject) => {
        // 模拟登录验证
        const user = mockData.users.find(
          u => u.username === credentials.username && u.password === credentials.password
        )
        
        if (user) {
          commit('SET_USER', user)
          localStorage.setItem('user-token', 'fake-jwt-token')
          resolve(user)
        } else {
          reject(new Error('用户名或密码错误'))
        }
      })
    },
    logout({ commit }) {
      commit('SET_USER', null)
      localStorage.removeItem('user-token')
    }
  },
  getters: {
    isAuthenticated: state => !!state.user,
    // 获取有赛程的赛事
    competitionsWithSchedules: state => {
      return state.competitions.map(comp => ({
        ...comp,
        schedules: state.schedules.filter(s => s.competitionId === comp.id)
      }))
    },

      // 计算积分榜
  rankings: (state) => {
    const rankings = {};
    
    // 初始化所有球队
    state.teams.forEach(team => {
      if (!rankings[team.id]) {
        rankings[team.id] = {
          teamId: team.id,
          name: team.name,
          logo: team.logo,
          coach: team.coach,
          competitionId: 1, // 简化处理
          matches: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
          homeMatches: 0,
          homeWins: 0,
          recentForm: []
        };
      }
    });
    
    // 处理比赛记录
    state.matches.forEach(match => {
      const schedule = state.schedules.find(s => s.id === match.scheduleId);
      if (!schedule) return;
      
      const homeTeamId = schedule.homeTeamId;
      const awayTeamId = schedule.awayTeamId;
      
      if (!rankings[homeTeamId] || !rankings[awayTeamId]) return;
      
      // 更新比赛场次
      rankings[homeTeamId].matches++;
      rankings[awayTeamId].matches++;
      rankings[homeTeamId].homeMatches++;
      
      // 更新进球数
      rankings[homeTeamId].goalsFor += match.homeScore;
      rankings[homeTeamId].goalsAgainst += match.awayScore;
      rankings[awayTeamId].goalsFor += match.awayScore;
      rankings[awayTeamId].goalsAgainst += match.homeScore;
      
      // 判断胜负
      if (match.homeScore > match.awayScore) {
        // 主队胜
        rankings[homeTeamId].wins++;
        rankings[homeTeamId].points += 3;
        rankings[homeTeamId].homeWins++;
        rankings[awayTeamId].losses++;
        
        rankings[homeTeamId].recentForm.push('W');
        rankings[awayTeamId].recentForm.push('L');
      } else if (match.homeScore < match.awayScore) {
        // 客队胜
        rankings[awayTeamId].wins++;
        rankings[awayTeamId].points += 3;
        rankings[homeTeamId].losses++;
        
        rankings[homeTeamId].recentForm.push('L');
        rankings[awayTeamId].recentForm.push('W');
      } else {
        // 平局
        rankings[homeTeamId].draws++;
        rankings[awayTeamId].draws++;
        rankings[homeTeamId].points += 1;
        rankings[awayTeamId].points += 1;
        
        rankings[homeTeamId].recentForm.push('D');
        rankings[awayTeamId].recentForm.push('D');
      }
      
      // 保持最近5场战绩
      if (rankings[homeTeamId].recentForm.length > 5) {
        rankings[homeTeamId].recentForm.shift();
      }
      if (rankings[awayTeamId].recentForm.length > 5) {
        rankings[awayTeamId].recentForm.shift();
      }
    });
    
    // 转换为数组并按积分排序
    return Object.values(rankings)
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        const aDiff = a.goalsFor - a.goalsAgainst;
        const bDiff = b.goalsFor - b.goalsAgainst;
        if (bDiff !== aDiff) return bDiff - aDiff;
        return b.goalsFor - a.goalsFor;
      });
  }
  }
})