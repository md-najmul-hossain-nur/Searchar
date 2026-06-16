export const Routes = {
  // Auth
  Login:          'Login',
  Register:       'Register',
  ForgotPassword: 'ForgotPassword',

  // User tabs
  UserHome:         'UserHome',
  Feed:             'Feed',
  MissingPersons:   'MissingPersons',
  ReportMissing:    'ReportMissing',
  Donation:         'Donation',
  Profile:          'Profile',
  Notifications:    'Notifications',
  PostDetail:       'PostDetail',

  // Volunteer tabs
  VolunteerHome:    'VolunteerHome',
  Missions:         'Missions',
  MissionDetail:    'MissionDetail',
  SubmitProof:      'SubmitProof',
  Achievements:     'Achievements',

  // Police tabs
  PoliceHome:       'PoliceHome',
  Cases:            'Cases',
  CaseDetail:       'CaseDetail',
  Broadcast:        'Broadcast',

  // Camera Contributor tabs
  CameraHome:       'CameraHome',
  Feeds:            'Feeds',
  UploadFeed:       'UploadFeed',
  Earnings:         'Earnings',

  // Shared (all roles)
  EditProfile:      'EditProfile',
  ChangePassword:   'ChangePassword',
  CreatePost:       'CreatePost',
  CommunityFeed:    'CommunityFeed',

  // User extras
  VolunteerApply:   'VolunteerApply',

  // Police extras
  RedZone:          'RedZone',
  VolunteerProofs:  'VolunteerProofs',

  // Camera extras
  Withdrawal:       'Withdrawal',

  // Shared extras
  NearbyServices:   'NearbyServices',
} as const;

export type RouteName = (typeof Routes)[keyof typeof Routes];
