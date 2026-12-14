const Sidebar = () =>{
    return(
        <aside className="sidebar">
            <h2>EduDash</h2>
            <div className="profile">
                <div className="profile-image">
                    M
                </div>
                <div>
                 <div className="profile-name">
                        Maverick Takeshi
                    </div>

                    <div className="profile-email">
                        Mtakeshi@gmail.com
                    </div>
                    </div>
                    </div>
                
            <nav>
                <a href="#" className="active">
                    Dashboard
                </a>
                <a href="#">
                    My Courses
                </a>
                <a href="#">
                    Assignments
                </a>
                <a href="#">
                    Activity
                </a>
                <a href="#">
                    Messages
                </a>
                <a href="#">
                    Performance
                </a>
                <a href="#">
                    Notifications
                </a>
                <a href="#">
                    Settings
                </a>
                </nav>
        
        </aside>
    )
}
export default Sidebar;