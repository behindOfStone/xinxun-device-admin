
const useCommonStore = defineStore(
  'common',
  {
    state: () => ({
      deviceChange: false
    }),
    actions: {
      setChange() {
        this.deviceChange = true
      },
      clearChange() {
        this.deviceChange = false
      }
    }
  })

export default useCommonStore
