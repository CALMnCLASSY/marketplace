import React from 'react';
import PostItemForm from '../components/PostItemForm';
import './PostItem.css';

const PostItem: React.FC = () => {
  return (
    <div className="post-item-page">
      <div className="page-container">
        <PostItemForm />
      </div>
    </div>
  );
};

export default PostItem;
