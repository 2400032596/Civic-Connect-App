# CivicConnect - Civic Engagement Platform

A comprehensive web application that facilitates transparent communication between citizens and elected officials, featuring issue reporting, feedback mechanisms, and moderated interactions.

## Features

### For Citizens
- **Issue Reporting**: Submit detailed reports about community issues with categorization and location
- **Personal Dashboard**: Track submitted issues with real-time status updates
- **Official Updates**: Receive announcements and responses from elected officials
- **Status Tracking**: Monitor issue progress through stages (Submitted → Under Review → In Progress → Resolved)

### For Politicians
- **Issue Management**: View and respond to citizen-reported issues
- **Dual Response System**: Send public responses (visible to all) or private responses (citizen-only)
- **Status Control**: Update issue statuses to keep constituents informed
- **Announcements**: Post official announcements to all citizens
- **Filtering & Search**: Filter issues by category, status, and date

### For Moderators
- **Content Review**: Approve or reject issues, responses, and announcements
- **Quality Control**: Ensure all content meets community standards
- **Action Logging**: Track all moderation decisions with reasons
- **Real-time Monitoring**: Dashboard showing pending items requiring review

### For Administrators
- **User Management**: Create, update, and delete user accounts across all roles
- **Analytics Dashboard**: View platform statistics and engagement metrics
- **System Monitoring**: Track user activity, issue metrics, and response times
- **Role Assignment**: Manage user permissions and access levels

## Technology Stack

### Frontend
- **React 18.3**: Modern UI with functional components and hooks
- **TypeScript**: Type-safe code throughout the application
- **Tailwind CSS**: Responsive, mobile-first design system
- **Lucide React**: Professional icon library
- **Vite**: Fast development server and optimized builds

### Backend & Database
- **Supabase**: PostgreSQL database with real-time capabilities
- **Row Level Security (RLS)**: Database-level security policies
- **RESTful API**: Type-safe API calls with Supabase client

## Project Structure

```
civicconnect/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AdminDashboard.tsx
│   │   │   └── UserManagement.tsx
│   │   ├── citizen/
│   │   │   ├── CitizenDashboard.tsx
│   │   │   ├── MyIssues.tsx
│   │   │   └── SubmitIssue.tsx
│   │   ├── moderator/
│   │   │   ├── ModeratorDashboard.tsx
│   │   │   └── ModerateContent.tsx
│   │   ├── politician/
│   │   │   ├── PoliticianDashboard.tsx
│   │   │   ├── IssuesManager.tsx
│   │   │   └── AnnouncementsManager.tsx
│   │   ├── Layout.tsx
│   │   └── Login.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── lib/
│   │   └── supabase.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── supabase/
│   └── migrations/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager
- Supabase account (database is already configured)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**

   The `.env` file is already configured with Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Database Setup**

   The database schema is already applied with the following tables:
   - `users` - User accounts with role-based access
   - `issues` - Citizen-reported issues
   - `responses` - Politician responses to issues
   - `announcements` - Official announcements
   - `moderation_actions` - Moderation activity log

### Running the Application

1. **Development Mode**
   ```bash
   npm run dev
   ```
   Application will be available at `http://localhost:5173`

2. **Production Build**
   ```bash
   npm run build
   npm run preview
   ```

3. **Type Checking**
   ```bash
   npm run typecheck
   ```

4. **Linting**
   ```bash
   npm run lint
   ```

## Demo Credentials

Use these credentials to test different user roles:

| Role | Email | Password |
|------|-------|----------|
| **Citizen** | citizen@civicconnect.com | any password |
| **Politician** | politician@civicconnect.com | any password |
| **Moderator** | moderator@civicconnect.com | any password |
| **Admin** | admin@civicconnect.com | any password |

*Note: For demo purposes, any password will work with these accounts.*

## User Guide

### Citizen Workflow
1. **Login** with citizen credentials
2. **Report Issue**: Click "Report Issue" → Fill form → Submit
3. **Track Progress**: View "My Issues" to see status updates
4. **Read Updates**: Check dashboard for official announcements and responses

### Politician Workflow
1. **Login** with politician credentials
2. **View Issues**: Browse all approved citizen issues
3. **Filter Issues**: Use category and status filters to find specific issues
4. **Respond**: Click "Respond to Issue" → Write response → Choose public/private → Submit
5. **Update Status**: Change issue status dropdown to reflect progress
6. **Post Announcements**: Create announcements for all citizens

### Moderator Workflow
1. **Login** with moderator credentials
2. **Review Content**: Check pending issues, responses, and announcements
3. **Approve/Reject**: Review each item and take appropriate action
4. **Provide Feedback**: Add rejection reasons to help users understand guidelines
5. **Monitor Dashboard**: Track moderation statistics

### Admin Workflow
1. **Login** with admin credentials
2. **Manage Users**: Add, edit, or remove user accounts
3. **Assign Roles**: Change user roles as needed
4. **View Analytics**: Monitor platform usage and engagement metrics
5. **System Health**: Review statistics and identify trends

## Key Features Explained

### Issue Status Flow
- **Submitted**: New issue awaiting review
- **Under Review**: Politician/official is reviewing
- **In Progress**: Action is being taken
- **Resolved**: Issue has been addressed

### Response Types
- **Public Response**: Visible to all users, promotes transparency
- **Private Response**: Visible only to issue creator, for sensitive matters

### Moderation System
- All content requires moderator approval before going live
- Moderators can approve or reject with documented reasons
- Complete audit trail of all moderation actions

### Role-Based Access Control
- Each role has specific permissions enforced at database level
- Citizens can create issues and view responses
- Politicians can respond to issues and post announcements
- Moderators can approve/reject all content
- Admins have full system access

## Security Features

- **Row Level Security (RLS)**: Database-level access control
- **Role-Based Permissions**: Enforced throughout the application
- **Input Validation**: All forms validate data before submission
- **XSS Protection**: React's built-in protection against cross-site scripting
- **Content Moderation**: All public content reviewed before publication

## Responsive Design

The application is fully responsive and tested on:
- **Desktop**: 1920px and above
- **Laptop**: 1366px - 1920px
- **Tablet**: 768px - 1365px
- **Mobile**: 320px - 767px

## Accessibility Features

- Semantic HTML5 markup
- ARIA labels for screen readers
- Keyboard navigation support
- Sufficient color contrast ratios
- Focus indicators on interactive elements
- Alt text for icons and images

## API Endpoints

The application uses Supabase's auto-generated REST API:

### Users
- `GET /users` - List all users
- `POST /users` - Create new user
- `PATCH /users/{id}` - Update user
- `DELETE /users/{id}` - Delete user

### Issues
- `GET /issues` - List issues (with filters)
- `POST /issues` - Create new issue
- `PATCH /issues/{id}` - Update issue

### Responses
- `GET /responses` - List responses
- `POST /responses` - Create response
- `PATCH /responses/{id}` - Update response

### Announcements
- `GET /announcements` - List announcements
- `POST /announcements` - Create announcement
- `PATCH /announcements/{id}` - Update announcement

### Moderation Actions
- `GET /moderation_actions` - List moderation history
- `POST /moderation_actions` - Log moderation action

## Troubleshooting

### Common Issues

**Issue**: Application won't start
- **Solution**: Run `npm install` to ensure all dependencies are installed

**Issue**: Database connection error
- **Solution**: Verify `.env` file contains correct Supabase credentials

**Issue**: Login not working
- **Solution**: Ensure you're using one of the demo accounts listed above

**Issue**: Build fails
- **Solution**: Run `npm run typecheck` to identify TypeScript errors

## Future Enhancements

Potential features for future versions:
- Real-time notifications using Supabase Realtime
- Image upload for issue reports
- Geographic mapping of issues
- Email notifications
- Mobile app (React Native)
- Advanced analytics and reporting
- Multi-language support
- Dark mode theme

## Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is for demonstration purposes. Feel free to use and modify as needed.

## Support

For questions or issues:
- Review this documentation
- Check the troubleshooting section
- Examine console logs for error messages

## Credits

Built with modern web technologies:
- React Team for React framework
- Vercel for Vite build tool
- Supabase for backend infrastructure
- Tailwind Labs for Tailwind CSS
- Lucide for icon library
