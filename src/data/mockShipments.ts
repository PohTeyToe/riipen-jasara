import type { Shipment } from '@/types'

// 32 shipments. Roughly half clean, roughly half with exceptions.
// Plausible US + CA destinations, realistic carriers, realistic actor names.
// All data is invented for the demo.

export const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: 'SHP-10421',
    destinationName: 'Northvale Outdoor Co.',
    destinationCity: 'Boulder',
    destinationRegion: 'CO',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 1226 0341',
    status: 'shipped',
    shipDate: '2026-04-21T14:12:00Z',
    lastEventAt: '2026-04-22T18:04:00Z',
    exceptions: [
      {
        id: 'EXC-44021',
        shipmentId: 'SHP-10421',
        type: 'short',
        state: 'investigating',
        severity: 'medium',
        openedAt: '2026-04-22T15:33:00Z',
        events: [
          {
            id: 'EVT-90011',
            exceptionId: 'EXC-44021',
            timestamp: '2026-04-22T15:33:00Z',
            actorName: 'Maya Tremblay',
            priorState: null,
            nextState: 'open',
            note: 'Packout caught two SKUs short on a 12-unit order. Held the parcel before label.'
          },
          {
            id: 'EVT-90012',
            exceptionId: 'EXC-44021',
            timestamp: '2026-04-22T17:48:00Z',
            actorName: 'Devon Ortiz',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Pulling cycle count on bin A4-12. Pick face looked light all morning.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10422',
    destinationName: 'Harbor & Pine Mercantile',
    destinationCity: 'Portland',
    destinationRegion: 'ME',
    destinationCountry: 'US',
    carrier: 'UPS',
    trackingNumber: '1Z 9R8 4A2 09 4421 3308',
    status: 'delivered',
    shipDate: '2026-03-14T11:22:00Z',
    lastEventAt: '2026-03-17T16:50:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10423',
    destinationName: 'Cascade Cycle Supply',
    destinationCity: 'Vancouver',
    destinationRegion: 'BC',
    destinationCountry: 'CA',
    carrier: 'Canada Post',
    trackingNumber: 'CA 4421 9982 871',
    status: 'returned',
    shipDate: '2026-04-02T19:01:00Z',
    lastEventAt: '2026-04-09T13:14:00Z',
    exceptions: [
      {
        id: 'EXC-44022',
        shipmentId: 'SHP-10423',
        type: 'address_issue',
        state: 'resolved',
        severity: 'low',
        openedAt: '2026-04-04T09:11:00Z',
        events: [
          {
            id: 'EVT-90020',
            exceptionId: 'EXC-44022',
            timestamp: '2026-04-04T09:11:00Z',
            actorName: 'Priya Bhandari',
            priorState: null,
            nextState: 'open',
            note: 'Carrier flagged unit number missing on second line. Suite 314 not on label.'
          },
          {
            id: 'EVT-90021',
            exceptionId: 'EXC-44022',
            timestamp: '2026-04-05T10:42:00Z',
            actorName: 'Priya Bhandari',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Reached the seller. Confirmed Suite 314, Building C. Updating address record.'
          },
          {
            id: 'EVT-90022',
            exceptionId: 'EXC-44022',
            timestamp: '2026-04-08T14:00:00Z',
            actorName: 'Devon Ortiz',
            priorState: 'investigating',
            nextState: 'resolved',
            note: 'Reshipped under SHP-10488 with corrected address. Original returned to A1-Receiving.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10424',
    destinationName: 'Riverline Apparel',
    destinationCity: 'Toronto',
    destinationRegion: 'ON',
    destinationCountry: 'CA',
    carrier: 'Canada Post',
    trackingNumber: 'CA 7710 0431 224',
    status: 'shipped',
    shipDate: '2026-04-19T15:55:00Z',
    lastEventAt: '2026-04-20T09:41:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10425',
    destinationName: 'Halberd Hardware',
    destinationCity: 'Pittsburgh',
    destinationRegion: 'PA',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 1140 9962',
    status: 'held',
    shipDate: '2026-04-25T10:08:00Z',
    lastEventAt: '2026-04-26T08:22:00Z',
    exceptions: [
      {
        id: 'EXC-44023',
        shipmentId: 'SHP-10425',
        type: 'damaged',
        state: 'open',
        severity: 'high',
        openedAt: '2026-04-26T08:22:00Z',
        events: [
          {
            id: 'EVT-90030',
            exceptionId: 'EXC-44023',
            timestamp: '2026-04-26T08:22:00Z',
            actorName: 'Liam Becker',
            priorState: null,
            nextState: 'open',
            note: 'Outer carton crushed on left face during truck load. Two anvil sets compromised.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10426',
    destinationName: 'Whitepine Pet Goods',
    destinationCity: 'Asheville',
    destinationRegion: 'NC',
    destinationCountry: 'US',
    carrier: 'USPS',
    trackingNumber: '9400 1112 0299 3411 4422',
    status: 'delivered',
    shipDate: '2026-03-29T13:01:00Z',
    lastEventAt: '2026-04-01T11:08:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10427',
    destinationName: 'Ironbridge Roastery',
    destinationCity: 'Calgary',
    destinationRegion: 'AB',
    destinationCountry: 'CA',
    carrier: 'UPS',
    trackingNumber: '1Z 4A1 9R2 22 7780 1132',
    status: 'shipped',
    shipDate: '2026-04-23T17:42:00Z',
    lastEventAt: '2026-04-24T11:55:00Z',
    exceptions: [
      {
        id: 'EXC-44024',
        shipmentId: 'SHP-10427',
        type: 'mislabeled',
        state: 'reshipped',
        severity: 'medium',
        openedAt: '2026-04-24T08:14:00Z',
        events: [
          {
            id: 'EVT-90040',
            exceptionId: 'EXC-44024',
            timestamp: '2026-04-24T08:14:00Z',
            actorName: 'Rosa Calderon',
            priorState: null,
            nextState: 'open',
            note: 'UPS scan rejected the label. Tracking number on the carton was the wrong order.'
          },
          {
            id: 'EVT-90041',
            exceptionId: 'EXC-44024',
            timestamp: '2026-04-24T09:30:00Z',
            actorName: 'Rosa Calderon',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Pulled the parcel back. The original label belonged to SHP-10412.'
          },
          {
            id: 'EVT-90042',
            exceptionId: 'EXC-44024',
            timestamp: '2026-04-24T11:55:00Z',
            actorName: 'Eitan Markovich',
            priorState: 'investigating',
            nextState: 'reshipped',
            note: 'Reprinted, swapped on dock, handed back at 11:50. New scan accepted.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10428',
    destinationName: 'Greenline Garden Supply',
    destinationCity: 'Sacramento',
    destinationRegion: 'CA',
    destinationCountry: 'US',
    carrier: 'USPS',
    trackingNumber: '9400 1108 0033 5512 9909',
    status: 'delivered',
    shipDate: '2026-03-08T12:33:00Z',
    lastEventAt: '2026-03-12T15:20:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10429',
    destinationName: 'Foundry Coffee Roasters',
    destinationCity: 'Detroit',
    destinationRegion: 'MI',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 0901 4419',
    status: 'returned',
    shipDate: '2026-03-17T09:55:00Z',
    lastEventAt: '2026-03-21T08:01:00Z',
    exceptions: [
      {
        id: 'EXC-44025',
        shipmentId: 'SHP-10429',
        type: 'carrier_rejected',
        state: 'closed',
        severity: 'high',
        openedAt: '2026-03-18T08:42:00Z',
        events: [
          {
            id: 'EVT-90050',
            exceptionId: 'EXC-44025',
            timestamp: '2026-03-18T08:42:00Z',
            actorName: 'Marcus Whittaker',
            priorState: null,
            nextState: 'open',
            note: 'FedEx kicked the parcel at hub on weight discrepancy. Listed 4.2kg, scaled at 6.8kg.'
          },
          {
            id: 'EVT-90051',
            exceptionId: 'EXC-44025',
            timestamp: '2026-03-18T13:11:00Z',
            actorName: 'Marcus Whittaker',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Reweighed in receiving. 6.84kg. Original manifest from packout was wrong on this SKU.'
          },
          {
            id: 'EVT-90052',
            exceptionId: 'EXC-44025',
            timestamp: '2026-03-19T10:24:00Z',
            actorName: 'Sana Khoury',
            priorState: 'investigating',
            nextState: 'resolved',
            note: 'Updated SKU weight in inventory master. Reshipped under SHP-10491 with right rate.'
          },
          {
            id: 'EVT-90053',
            exceptionId: 'EXC-44025',
            timestamp: '2026-03-21T08:01:00Z',
            actorName: 'Sana Khoury',
            priorState: 'resolved',
            nextState: 'closed',
            note: 'Buyer confirmed delivery on the reship. Closing this one.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10430',
    destinationName: 'Aspenfield Bakery',
    destinationCity: 'Halifax',
    destinationRegion: 'NS',
    destinationCountry: 'CA',
    carrier: 'Canada Post',
    trackingNumber: 'CA 8821 1190 002',
    status: 'delivered',
    shipDate: '2026-04-11T14:18:00Z',
    lastEventAt: '2026-04-15T10:02:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10431',
    destinationName: 'Edgewater Outfitters',
    destinationCity: 'Seattle',
    destinationRegion: 'WA',
    destinationCountry: 'US',
    carrier: 'UPS',
    trackingNumber: '1Z 7B2 0Y8 11 4490 8821',
    status: 'shipped',
    shipDate: '2026-04-26T16:00:00Z',
    lastEventAt: '2026-04-27T12:30:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10432',
    destinationName: 'Sunbelt Skincare',
    destinationCity: 'Phoenix',
    destinationRegion: 'AZ',
    destinationCountry: 'US',
    carrier: 'DHL',
    trackingNumber: 'DHL 4429 8810 220',
    status: 'shipped',
    shipDate: '2026-04-27T11:24:00Z',
    lastEventAt: '2026-04-28T14:09:00Z',
    exceptions: [
      {
        id: 'EXC-44026',
        shipmentId: 'SHP-10432',
        type: 'short',
        state: 'open',
        severity: 'medium',
        openedAt: '2026-04-28T14:09:00Z',
        events: [
          {
            id: 'EVT-90060',
            exceptionId: 'EXC-44026',
            timestamp: '2026-04-28T14:09:00Z',
            actorName: 'Hannah Yusupova',
            priorState: null,
            nextState: 'open',
            note: 'Buyer reports four serums missing from a 24-unit case. Photos show four open cells.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10433',
    destinationName: 'Mountainfoot Climbing Gym',
    destinationCity: 'Salt Lake City',
    destinationRegion: 'UT',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 4488 1023',
    status: 'delivered',
    shipDate: '2026-03-25T09:42:00Z',
    lastEventAt: '2026-03-29T17:10:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10434',
    destinationName: 'Tidewater Pet Treats',
    destinationCity: 'Charleston',
    destinationRegion: 'SC',
    destinationCountry: 'US',
    carrier: 'USPS',
    trackingNumber: '9400 1199 4422 8810 0061',
    status: 'shipped',
    shipDate: '2026-04-24T10:01:00Z',
    lastEventAt: '2026-04-25T08:55:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10435',
    destinationName: 'Quartz Lane Stationery',
    destinationCity: 'Austin',
    destinationRegion: 'TX',
    destinationCountry: 'US',
    carrier: 'UPS',
    trackingNumber: '1Z 1A0 5R2 09 7711 0341',
    status: 'shipped',
    shipDate: '2026-04-15T13:18:00Z',
    lastEventAt: '2026-04-17T11:09:00Z',
    exceptions: [
      {
        id: 'EXC-44027',
        shipmentId: 'SHP-10435',
        type: 'mislabeled',
        state: 'investigating',
        severity: 'medium',
        openedAt: '2026-04-16T08:30:00Z',
        events: [
          {
            id: 'EVT-90070',
            exceptionId: 'EXC-44027',
            timestamp: '2026-04-16T08:30:00Z',
            actorName: 'Eitan Markovich',
            priorState: null,
            nextState: 'open',
            note: 'Pick scan and pack scan disagree on inner SKU. Two journals tagged as one notebook line.'
          },
          {
            id: 'EVT-90071',
            exceptionId: 'EXC-44027',
            timestamp: '2026-04-17T11:09:00Z',
            actorName: 'Liam Becker',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Pulling barcode mapping. Likely the SKU-mapping import last Friday left two aliases.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10436',
    destinationName: 'Piedmont Specialty Foods',
    destinationCity: 'Greensboro',
    destinationRegion: 'NC',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 0044 7711',
    status: 'delivered',
    shipDate: '2026-03-12T15:38:00Z',
    lastEventAt: '2026-03-15T10:21:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10437',
    destinationName: 'Lakeside Ski & Board',
    destinationCity: 'Burlington',
    destinationRegion: 'VT',
    destinationCountry: 'US',
    carrier: 'UPS',
    trackingNumber: '1Z 9C2 1Y4 12 0044 7780',
    status: 'shipped',
    shipDate: '2026-04-09T09:55:00Z',
    lastEventAt: '2026-04-11T13:11:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10438',
    destinationName: 'Beaconhill Audio',
    destinationCity: 'Boston',
    destinationRegion: 'MA',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 1212 5500',
    status: 'returned',
    shipDate: '2026-03-22T12:00:00Z',
    lastEventAt: '2026-03-30T09:18:00Z',
    exceptions: [
      {
        id: 'EXC-44028',
        shipmentId: 'SHP-10438',
        type: 'damaged',
        state: 'closed',
        severity: 'high',
        openedAt: '2026-03-26T11:32:00Z',
        events: [
          {
            id: 'EVT-90080',
            exceptionId: 'EXC-44028',
            timestamp: '2026-03-26T11:32:00Z',
            actorName: 'Priya Bhandari',
            priorState: null,
            nextState: 'open',
            note: 'Buyer photo shows a cracked subwoofer cone. Box looks fine outside, internal failure.'
          },
          {
            id: 'EVT-90081',
            exceptionId: 'EXC-44028',
            timestamp: '2026-03-27T10:15:00Z',
            actorName: 'Sana Khoury',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Asking for a return so we can teardown. Also pulling the pack video for that station.'
          },
          {
            id: 'EVT-90082',
            exceptionId: 'EXC-44028',
            timestamp: '2026-03-29T14:50:00Z',
            actorName: 'Sana Khoury',
            priorState: 'investigating',
            nextState: 'refunded',
            note: 'Manufacturer defect on the cone, not pack damage. Refunded the buyer, claiming with vendor.'
          },
          {
            id: 'EVT-90083',
            exceptionId: 'EXC-44028',
            timestamp: '2026-03-30T09:18:00Z',
            actorName: 'Marcus Whittaker',
            priorState: 'refunded',
            nextState: 'closed',
            note: 'Vendor RMA filed. Closing on our side.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10439',
    destinationName: 'Rivermarket Provisions',
    destinationCity: 'Kansas City',
    destinationRegion: 'MO',
    destinationCountry: 'US',
    carrier: 'USPS',
    trackingNumber: '9400 1100 8821 4490 1102',
    status: 'delivered',
    shipDate: '2026-04-04T08:11:00Z',
    lastEventAt: '2026-04-08T13:45:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10440',
    destinationName: 'Polaris Bicycle Parts',
    destinationCity: 'Minneapolis',
    destinationRegion: 'MN',
    destinationCountry: 'US',
    carrier: 'UPS',
    trackingNumber: '1Z 0E1 4R2 09 1188 4420',
    status: 'shipped',
    shipDate: '2026-04-26T13:02:00Z',
    lastEventAt: '2026-04-27T07:50:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10441',
    destinationName: 'Maplewood Tea Co.',
    destinationCity: 'Montreal',
    destinationRegion: 'QC',
    destinationCountry: 'CA',
    carrier: 'Canada Post',
    trackingNumber: 'CA 0099 3322 110',
    status: 'shipped',
    shipDate: '2026-04-20T16:21:00Z',
    lastEventAt: '2026-04-22T09:34:00Z',
    exceptions: [
      {
        id: 'EXC-44029',
        shipmentId: 'SHP-10441',
        type: 'address_issue',
        state: 'open',
        severity: 'low',
        openedAt: '2026-04-22T09:34:00Z',
        events: [
          {
            id: 'EVT-90090',
            exceptionId: 'EXC-44029',
            timestamp: '2026-04-22T09:34:00Z',
            actorName: 'Maya Tremblay',
            priorState: null,
            nextState: 'open',
            note: 'Postal code on label was H2X 1B4, validator wants H2X 1Y4. Buyer not yet reached.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10442',
    destinationName: 'Foothill Hardware Co.',
    destinationCity: 'Denver',
    destinationRegion: 'CO',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 9988 3322',
    status: 'delivered',
    shipDate: '2026-03-30T11:10:00Z',
    lastEventAt: '2026-04-02T17:42:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10443',
    destinationName: 'Wellbrook Wellness',
    destinationCity: 'Ottawa',
    destinationRegion: 'ON',
    destinationCountry: 'CA',
    carrier: 'Canada Post',
    trackingNumber: 'CA 4490 7711 022',
    status: 'shipped',
    shipDate: '2026-04-22T10:45:00Z',
    lastEventAt: '2026-04-24T08:15:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10444',
    destinationName: 'Brightline Electronics',
    destinationCity: 'San Jose',
    destinationRegion: 'CA',
    destinationCountry: 'US',
    carrier: 'DHL',
    trackingNumber: 'DHL 1102 4429 880',
    status: 'held',
    shipDate: '2026-04-28T14:55:00Z',
    lastEventAt: '2026-04-29T09:11:00Z',
    exceptions: [
      {
        id: 'EXC-44030',
        shipmentId: 'SHP-10444',
        type: 'carrier_rejected',
        state: 'investigating',
        severity: 'high',
        openedAt: '2026-04-29T09:11:00Z',
        events: [
          {
            id: 'EVT-90100',
            exceptionId: 'EXC-44030',
            timestamp: '2026-04-29T09:11:00Z',
            actorName: 'Hannah Yusupova',
            priorState: null,
            nextState: 'open',
            note: 'DHL refused at hub. Battery declaration missing on the lithium-ion shipment.'
          },
          {
            id: 'EVT-90101',
            exceptionId: 'EXC-44030',
            timestamp: '2026-04-29T11:24:00Z',
            actorName: 'Devon Ortiz',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Pulling the dangerous-goods doc and the pack station printer log. Will resubmit today.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10445',
    destinationName: 'Cedarcreek Ceramics',
    destinationCity: 'Asheville',
    destinationRegion: 'NC',
    destinationCountry: 'US',
    carrier: 'USPS',
    trackingNumber: '9400 1102 8810 9988 4421',
    status: 'delivered',
    shipDate: '2026-03-19T09:09:00Z',
    lastEventAt: '2026-03-23T14:33:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10446',
    destinationName: 'Steelfox Tools',
    destinationCity: 'Cleveland',
    destinationRegion: 'OH',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 4400 2233',
    status: 'shipped',
    shipDate: '2026-04-25T15:32:00Z',
    lastEventAt: '2026-04-27T10:18:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10447',
    destinationName: 'Glasshouse Botanicals',
    destinationCity: 'Berkeley',
    destinationRegion: 'CA',
    destinationCountry: 'US',
    carrier: 'UPS',
    trackingNumber: '1Z 2D2 8R2 11 4421 0099',
    status: 'returned',
    shipDate: '2026-04-01T11:45:00Z',
    lastEventAt: '2026-04-08T12:55:00Z',
    exceptions: [
      {
        id: 'EXC-44031',
        shipmentId: 'SHP-10447',
        type: 'damaged',
        state: 'resolved',
        severity: 'high',
        openedAt: '2026-04-04T13:22:00Z',
        events: [
          {
            id: 'EVT-90110',
            exceptionId: 'EXC-44031',
            timestamp: '2026-04-04T13:22:00Z',
            actorName: 'Rosa Calderon',
            priorState: null,
            nextState: 'open',
            note: 'Two glass jars broke in transit. Buyer photo shows a soaked liner.'
          },
          {
            id: 'EVT-90111',
            exceptionId: 'EXC-44031',
            timestamp: '2026-04-05T08:50:00Z',
            actorName: 'Eitan Markovich',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Glass on this SKU has been at risk. Started a pack-spec review with the team.'
          },
          {
            id: 'EVT-90112',
            exceptionId: 'EXC-44031',
            timestamp: '2026-04-07T16:08:00Z',
            actorName: 'Eitan Markovich',
            priorState: 'investigating',
            nextState: 'reshipped',
            note: 'Reshipped under SHP-10498 with double dunnage. Buyer ack on Slack.'
          },
          {
            id: 'EVT-90113',
            exceptionId: 'EXC-44031',
            timestamp: '2026-04-08T12:55:00Z',
            actorName: 'Liam Becker',
            priorState: 'reshipped',
            nextState: 'resolved',
            note: 'Pack-spec for glass SKUs updated to require corner inserts. Done.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10448',
    destinationName: 'Northstar Office Supply',
    destinationCity: 'Winnipeg',
    destinationRegion: 'MB',
    destinationCountry: 'CA',
    carrier: 'Canada Post',
    trackingNumber: 'CA 7711 0099 333',
    status: 'shipped',
    shipDate: '2026-04-23T11:08:00Z',
    lastEventAt: '2026-04-24T14:52:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10449',
    destinationName: 'Coastal Surf Co.',
    destinationCity: 'San Diego',
    destinationRegion: 'CA',
    destinationCountry: 'US',
    carrier: 'UPS',
    trackingNumber: '1Z 7F0 6R2 09 0099 4421',
    status: 'delivered',
    shipDate: '2026-03-05T14:00:00Z',
    lastEventAt: '2026-03-09T11:14:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10450',
    destinationName: 'Brookline Spice House',
    destinationCity: 'Brooklyn',
    destinationRegion: 'NY',
    destinationCountry: 'US',
    carrier: 'USPS',
    trackingNumber: '9400 1100 4421 7711 0099',
    status: 'shipped',
    shipDate: '2026-04-26T12:14:00Z',
    lastEventAt: '2026-04-28T09:37:00Z',
    exceptions: [
      {
        id: 'EXC-44032',
        shipmentId: 'SHP-10450',
        type: 'short',
        state: 'resolved',
        severity: 'medium',
        openedAt: '2026-04-27T08:11:00Z',
        events: [
          {
            id: 'EVT-90120',
            exceptionId: 'EXC-44032',
            timestamp: '2026-04-27T08:11:00Z',
            actorName: 'Marcus Whittaker',
            priorState: null,
            nextState: 'open',
            note: 'Six tins of saffron came up short on the 36-tin order. Cycle-count needed on bin C2-08.'
          },
          {
            id: 'EVT-90121',
            exceptionId: 'EXC-44032',
            timestamp: '2026-04-27T15:42:00Z',
            actorName: 'Marcus Whittaker',
            priorState: 'open',
            nextState: 'investigating',
            note: 'Cycle count showed 12 missing across the bin. Pulling receiving log on the last vendor PO.'
          },
          {
            id: 'EVT-90122',
            exceptionId: 'EXC-44032',
            timestamp: '2026-04-28T09:37:00Z',
            actorName: 'Hannah Yusupova',
            priorState: 'investigating',
            nextState: 'resolved',
            note: 'Vendor under-shipped on the last receive. Reshipped buyer order, opened claim with vendor.'
          }
        ]
      }
    ]
  },
  {
    id: 'SHP-10451',
    destinationName: 'Lighthouse Books',
    destinationCity: 'Halifax',
    destinationRegion: 'NS',
    destinationCountry: 'CA',
    carrier: 'Canada Post',
    trackingNumber: 'CA 0099 4421 880',
    status: 'delivered',
    shipDate: '2026-03-26T10:00:00Z',
    lastEventAt: '2026-03-30T15:18:00Z',
    exceptions: []
  },
  {
    id: 'SHP-10452',
    destinationName: 'Barnyard Outdoor',
    destinationCity: 'Bozeman',
    destinationRegion: 'MT',
    destinationCountry: 'US',
    carrier: 'FedEx',
    trackingNumber: '7849 0099 4422',
    status: 'shipped',
    shipDate: '2026-04-27T16:48:00Z',
    lastEventAt: '2026-04-28T10:11:00Z',
    exceptions: []
  }
]
