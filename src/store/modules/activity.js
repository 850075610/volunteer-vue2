import { getAction } from '@/api/manage'

const activity = {
  state: {
    myActivities: [],
    loading: false
  },
  
  mutations: {
    SET_MY_ACTIVITIES(state, activities) {
      state.myActivities = activities;
    },
    ADD_MY_ACTIVITY(state, activity) {
      state.myActivities.unshift(activity);
    },
    SET_LOADING(state, loading) {
      state.loading = loading;
    }
  },
  
  actions: {
    // 获取我的活动列表
    async getMyActivities({ commit }) {
      commit('SET_LOADING', true);
      try {
        const res = await getAction('/activity/activityParticipant/myActivities');
        if (res.success) {
          commit('SET_MY_ACTIVITIES', res.result || []);
        }
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    // 更新我的活动列表（添加新报名的活动）
    updateMyActivities({ commit }, activity) {
      commit('ADD_MY_ACTIVITY', {
        ...activity,
        joinTime: new Date(),
        status: 'enrolled'
      });
    }
  }
};

export default activity; 