"""Test database initialization and CRUD operations."""
from database import init_db, get_session
from database.models import PlatformConnection, Post, ScheduledPost, GenerationHistory
from datetime import datetime, timedelta
import uuid

def test_database():
    """Test all database operations."""
    print("Initializing database...")
    engine = init_db()
    session = get_session(engine)

    print("[OK] Database initialized")

    # Test PlatformConnection
    print("\nTesting PlatformConnection...")
    conn = PlatformConnection(
        user_id="test_user",
        platform="facebook",
        connected=True,
        username="testuser",
        access_token="test_token_123",
        expires_at=datetime.now() + timedelta(days=30)
    )
    session.add(conn)
    session.commit()
    print("[OK] Created platform connection")

    # Query connection
    result = session.query(PlatformConnection).filter(
        PlatformConnection.user_id == "test_user"
    ).first()
    assert result is not None
    assert result.platform == "facebook"
    print("[OK] Queried platform connection")

    # Test Post
    print("\nTesting Post...")
    post = Post(
        id=str(uuid.uuid4()),
        user_id="test_user",
        platform="facebook",
        content="Test post content",
        status="draft"
    )
    session.add(post)
    session.commit()
    print("[OK] Created post")

    # Query post
    result = session.query(Post).filter(Post.user_id == "test_user").first()
    assert result is not None
    assert result.content == "Test post content"
    print("[OK] Queried post")

    # Test ScheduledPost
    print("\nTesting ScheduledPost...")
    scheduled = ScheduledPost(
        id=str(uuid.uuid4()),
        user_id="test_user",
        platform="twitter",
        content="Scheduled post",
        scheduled_time=datetime.now() + timedelta(hours=2),
        status="pending"
    )
    session.add(scheduled)
    session.commit()
    print("[OK] Created scheduled post")

    # Query scheduled post
    result = session.query(ScheduledPost).filter(
        ScheduledPost.user_id == "test_user"
    ).first()
    assert result is not None
    assert result.status == "pending"
    print("[OK] Queried scheduled post")

    # Test GenerationHistory
    print("\nTesting GenerationHistory...")
    history = GenerationHistory(
        id=str(uuid.uuid4()),
        user_id="test_user",
        type="image",
        prompt="a beautiful sunset",
        model="sd15",
        seed=12345,
        filepath="/outputs/test.png"
    )
    session.add(history)
    session.commit()
    print("[OK] Created generation history")

    # Query history
    result = session.query(GenerationHistory).filter(
        GenerationHistory.user_id == "test_user"
    ).first()
    assert result is not None
    assert result.type == "image"
    print("[OK] Queried generation history")

    # Test update
    print("\nTesting update operations...")
    post.status = "published"
    post.published_at = datetime.now()
    session.commit()
    result = session.query(Post).filter(Post.id == post.id).first()
    assert result.status == "published"
    print("[OK] Updated post")

    # Test delete
    print("\nTesting delete operations...")
    session.delete(post)
    session.commit()
    result = session.query(Post).filter(Post.id == post.id).first()
    assert result is None
    print("[OK] Deleted post")

    # Cleanup
    session.query(PlatformConnection).delete()
    session.query(ScheduledPost).delete()
    session.query(GenerationHistory).delete()
    session.commit()

    print("\n[SUCCESS] All database tests passed!")

if __name__ == "__main__":
    test_database()
