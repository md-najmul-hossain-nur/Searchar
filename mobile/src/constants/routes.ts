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
} as const;

export type RouteName = (typeof Routes)[keyof typeof Routes];
