"""Database models for Jenky platform."""
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

Base = declarative_base()


class PlatformConnection(Base):
    """Social media platform connections."""
    __tablename__ = 'platform_connections'

    id = Column(Integer, primary_key=True)
    user_id = Column(String(50), default='default_user')
    platform = Column(String(50), nullable=False)
    connected = Column(Boolean, default=False)
    username = Column(String(100))
    access_token = Column(Text)
    refresh_token = Column(Text)
    expires_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Post(Base):
    """Social media posts."""
    __tablename__ = 'posts'

    id = Column(String(50), primary_key=True)
    user_id = Column(String(50), default='default_user')
    platform = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    status = Column(String(20), default='draft')  # draft, published, scheduled, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    scheduled_time = Column(DateTime)
    published_at = Column(DateTime)
    platform_post_id = Column(String(100))
    media_urls = Column(Text)  # JSON string


class ScheduledPost(Base):
    """Scheduled posts with AI optimization."""
    __tablename__ = 'scheduled_posts'

    id = Column(String(50), primary_key=True)
    user_id = Column(String(50), default='default_user')
    platform = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    scheduled_time = Column(DateTime, nullable=False)
    status = Column(String(20), default='pending')  # pending, posted, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    engagement_score = Column(Integer)  # AI predicted engagement


class GenerationHistory(Base):
    """Image/video generation history."""
    __tablename__ = 'generation_history'

    id = Column(String(50), primary_key=True)
    user_id = Column(String(50), default='default_user')
    type = Column(String(20), nullable=False)  # image, video
    prompt = Column(Text, nullable=False)
    negative_prompt = Column(Text)
    model = Column(String(50), nullable=False)
    seed = Column(Integer)
    filepath = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)
    parameters = Column(Text)  # JSON string with all parameters


# Database setup
def get_engine(database_url='sqlite:///jenky.db'):
    """Create database engine."""
    return create_engine(database_url, echo=False)


def init_db(database_url='sqlite:///jenky.db'):
    """Initialize database with all tables."""
    engine = get_engine(database_url)
    Base.metadata.create_all(engine)
    return engine


def get_session(engine):
    """Get database session."""
    Session = sessionmaker(bind=engine)
    return Session()
