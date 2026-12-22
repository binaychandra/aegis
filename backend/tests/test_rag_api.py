"""
Simple test script for RAG API endpoints.
Run the FastAPI server first: uvicorn app.main:app --reload
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_upload_document():
    """Test document upload endpoint."""
    print("\n📤 Testing document upload...")
    
    # Upload a PDF file
    file_path = r"rag\nishal_resume.pdf"
    
    with open(file_path, 'rb') as f:
        files = {'file': (file_path, f, 'application/pdf')}
        response = requests.post(f"{BASE_URL}/api/rag/upload", files=files)
    
    if response.status_code == 200:
        result = response.json()
        print("✅ Upload successful!")
        print(f"   Chunks created: {result['chunks_count']}")
        print(f"   Total documents: {result['total_documents']}")
        print(f"   Stats: {json.dumps(result['stats'], indent=2)}")
    else:
        print(f"❌ Upload failed: {response.status_code}")
        print(f"   Error: {response.text}")
    
    return response.status_code == 200


def test_query_documents():
    """Test document query endpoint."""
    print("\n🔍 Testing document query...")
    
    query_data = {
        "query": "Tell me about Nishal Rajan's experience with AI and machine learning.",
        "max_results": 3
    }
    
    response = requests.post(
        f"{BASE_URL}/api/rag/query",
        json=query_data,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ Query successful!")
        print(f"   Total results: {result['total_results']}")
        
        for i, res in enumerate(result['results'], 1):
            print(f"\n   📊 Result {i} (Distance: {res['distance']:.4f}, Rank: {res['rank']})")
            print(f"   Source: {res['source']}")
            print(f"   Text preview: {res['text'][:150]}...")
    else:
        print(f"❌ Query failed: {response.status_code}")
        print(f"   Error: {response.text}")
    
    return response.status_code == 200


def test_get_stats():
    """Test stats endpoint."""
    print("\n📊 Testing stats endpoint...")
    
    response = requests.get(f"{BASE_URL}/api/rag/stats")
    
    if response.status_code == 200:
        result = response.json()
        print("✅ Stats retrieved!")
        print(f"   Stats: {json.dumps(result['stats'], indent=2)}")
    else:
        print(f"❌ Stats failed: {response.status_code}")
        print(f"   Error: {response.text}")
    
    return response.status_code == 200


def test_list_files():
    """Test list uploaded files endpoint."""
    print("\n📁 Testing list files endpoint...")
    
    response = requests.get(f"{BASE_URL}/api/rag/files")
    
    if response.status_code == 200:
        result = response.json()
        print("✅ Files list retrieved!")
        print(f"   Total files: {result['total_files']}")
        
        for i, file_info in enumerate(result['files'][:5], 1):  # Show first 5
            print(f"\n   File {i}:")
            print(f"     Name: {file_info['filename']}")
            print(f"     Size: {file_info['size']} bytes")
            print(f"     Uploaded: {file_info['uploaded_at']}")
    else:
        print(f"❌ List files failed: {response.status_code}")
        print(f"   Error: {response.text}")
    
    return response.status_code == 200


def test_download_file():
    """Test download file endpoint."""
    print("\n💾 Testing file download endpoint...")
    
    # First get the list of files
    list_response = requests.get(f"{BASE_URL}/api/rag/files")
    
    if list_response.status_code == 200:
        files = list_response.json()['files']
        
        if files:
            # Try to download the first file
            filename = files[0]['filename']
            response = requests.get(f"{BASE_URL}/api/rag/files/{filename}")
            
            if response.status_code == 200:
                print("✅ File download successful!")
                print(f"   Filename: {filename}")
                print(f"   Size: {len(response.content)} bytes")
            else:
                print(f"❌ File download failed: {response.status_code}")
        else:
            print("⚠️ No files available to download")
            return True
    else:
        print(f"❌ Could not list files: {list_response.status_code}")
        return False
    
    return response.status_code == 200


if __name__ == "__main__":
    print("🚀 Starting RAG API Tests...")
    print("=" * 50)
    
    # Test upload
    upload_success = test_upload_document()
    
    # Test query (only if upload succeeded)
    if upload_success:
        test_query_documents()
    
    # Test stats
    test_get_stats()
    
    # Test file listing
    test_list_files()
    
    # Test file download
    test_download_file()
    
    print("\n" + "=" * 50)
    print("✅ Tests completed!")
