import { createRouter, createWebHistory } from 'vue-router'
import ShipmentsList from '@/views/ShipmentsList.vue'
import ShipmentDetail from '@/views/ShipmentDetail.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'shipments',
      component: ShipmentsList
    },
    {
      path: '/shipments/:id',
      name: 'shipment-detail',
      component: ShipmentDetail,
      props: true
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
