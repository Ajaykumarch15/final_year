import { useEffect, useState } from "react";
import API from "../services/api";

function Profile() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    API.get("/profile/CS001") // sample rollNo
      .then(res => setProfile(res.data));
  }, []);

  if (!profile) return <p>Loading profile...</p>;

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-xl font-bold mb-2">Student Profile</h2>
      <p>CGPA: {profile.academicDetails.cgpa}</p>
      <p>Branch: {profile.academicDetails.branch}</p>

      <h3 className="mt-3 font-semibold">Coding Stats</h3>
      <p>LeetCode: {profile.codingProfiles.leetcode.problemsSolved} solved</p>
      <p>GFG: {profile.codingProfiles.geeksforgeeks.problemsSolved} solved</p>
    </div>
  );
}

export default Profile;
