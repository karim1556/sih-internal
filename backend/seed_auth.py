import os
import time
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()
url = os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL")
key = os.getenv("SUPABASE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not url or not key:
    print("Missing Supabase credentials!")
    exit(1)

supabase: Client = create_client(url, key)

demo_users = [
    ("controller@railways.gov.in", "railmind123", "Chief Section Controller", "SECTION_CONTROLLER", None),
    ("sm.aligarh@railways.gov.in", "aligarh123", "SM Aligarh (ALJN)", "STATION_MASTER", "ALJN"),
    ("sm.tundla@railways.gov.in", "tundla123", "SM Tundla (TDL)", "STATION_MASTER", "TDL"),
    ("sm.kanpur@railways.gov.in", "kanpur123", "SM Kanpur Central (CNB)", "STATION_MASTER", "CNB"),
    ("passenger@gmail.com", "passenger123", "Railway Passenger", "PASSENGER", None),
]

for email, password, full_name, role, station in demo_users:
    try:
        print(f"Attempting to sign up {email}...")
        res = supabase.auth.sign_up({
            "email": email,
            "password": password
        })
        
        user_id = None
        if res.user:
            user_id = res.user.id
            print(f"✅ Signed up {email} with ID {user_id}")
        else:
            print(f"⚠️ User {email} might already exist or require confirmation.")

        # If we didn't get an ID, maybe try to sign in to get the ID
        if not user_id:
            try:
                sign_in_res = supabase.auth.sign_in_with_password({"email": email, "password": password})
                user_id = sign_in_res.user.id
                print(f"✅ User already exists, fetched ID {user_id}")
            except Exception as e:
                print(f"Could not sign in to fetch ID for {email}: {e}")

        if user_id:
            profile = {
                "id": user_id,
                "email": email,
                "password": password,
                "full_name": full_name,
                "role": role,
                "assigned_station": station
            }
            supabase.table("user_profiles").upsert(profile).execute()
            print(f"✅ Synced profile for {email}")
            
    except Exception as e:
        print(f"❌ Failed for {email}: {e}")
    time.sleep(1)

print("\nDone seeding auth users!")
